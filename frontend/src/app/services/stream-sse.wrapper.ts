import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * Wrapper around the native EventSource API that exposes a clean RxJS Observable.
 *
 * - Emits the raw `data` payload of each SSE `message` event.
 * - Propagates any `error` event as an Observable error, triggering downstream error handling.
 * - Guarantees that the EventSource is closed when the subscription is disposed or an error occurs.
 *
 * This class replaces the previous ad‑hoc handling in `StreamSseHandler` and centralises
 * all SSE lifecycle concerns in a single, testable unit.
 */
@Injectable({
  providedIn: 'root'
})
export class StreamSseWrapper {
  private eventSource?: EventSource;

  /**
   * Opens an SSE connection to the given URL and returns an Observable that streams
   * the `data` field of each incoming message.
   *
   * @param url The absolute or relative URL of the SSE endpoint.
   * @returns Observable emitting string payloads.
   */
  connect(url: string): Observable<string> {
    return new Observable<string>((subscriber) => {
      // Initialise the native EventSource.
      this.eventSource = new EventSource(url);

      // Forward successful messages to the subscriber.
      this.eventSource.onmessage = (event: MessageEvent) => {
        subscriber.next(event.data);
      };

      // Forward errors and ensure resources are released.
      this.eventSource.onerror = (error: Event) => {
        subscriber.error(error);
        this.cleanup();
      };

      // Teardown logic: invoked when the consumer unsubscribes.
      return () => this.cleanup();
    });
  }

  /**
   * Closes the underlying EventSource if it exists.
   */
  private cleanup(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = undefined;
    }
  }
}
