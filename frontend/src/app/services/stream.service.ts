import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';

/**
 * Service responsible for establishing a Server‑Sent Events (SSE) connection
 * to the AI orchestrator streaming endpoint and exposing the incoming data
 * as an RxJS Observable.
 *
 * A bug was discovered where the EventSource was never closed when the
 * consuming component was destroyed, leading to memory leaks and stray
 * network traffic. This fix introduces a `disconnect()` method that safely
 * terminates the connection and completes the internal subject. The service
 * also implements `OnDestroy` to ensure cleanup if the service itself is
 * ever destroyed by Angular.
 */
@Injectable({
  providedIn: 'root'
})
export class StreamService implements OnDestroy {
  private eventSource?: EventSource;
  private streamSubject = new Subject<string>();

  /**
   * Opens an SSE connection to the provided URL and returns an Observable
   * that emits each incoming message as a string.
   */
  connect(url: string): Observable<string> {
    // Close any existing connection before opening a new one.
    this.disconnect();

    this.eventSource = new EventSource(url);

    this.eventSource.onmessage = (event: MessageEvent) => {
      this.streamSubject.next(event.data);
    };

    this.eventSource.onerror = (error: any) => {
      // Propagate the error through the subject and close the connection.
      this.streamSubject.error(error);
      this.disconnect();
    };

    return this.streamSubject.asObservable();
  }

  /**
   * Gracefully closes the SSE connection and completes the observable.
   */
  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = undefined;
    }
    // Complete the subject so subscribers know the stream ended.
    this.streamSubject.complete();
    // Reset the subject for potential future connections.
    this.streamSubject = new Subject<string>();
  }

  /**
   * Angular lifecycle hook – ensures cleanup when the service is destroyed.
   */
  ngOnDestroy(): void {
    this.disconnect();
  }
}
