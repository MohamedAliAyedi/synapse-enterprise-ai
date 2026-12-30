import { Observable } from 'rxjs';

/**
 * Handles Server-Sent Events (SSE) connections in a reusable, test‑friendly way.
 *
 * The class abstracts the native `EventSource` API and exposes a cold RxJS Observable.
 * Consumers can subscribe to the observable to receive streamed data and can
 * gracefully close the connection via the `close` method.
 */
export class StreamSseHandler {
  private eventSource?: EventSource;

  /**
   * @param url The full URL (including query parameters) to connect to.
   */
  constructor(private readonly url: string) {}

  /**
   * Opens an SSE connection and returns an Observable that emits the `data`
   * payload of each message. Errors from the EventSource are forwarded to the
   * Observable error channel and automatically close the connection.
   */
  connect(): Observable<string> {
    return new Observable<string>((observer) => {
      this.eventSource = new EventSource(this.url);

      this.eventSource.onmessage = (event: MessageEvent) => {
        observer.next(event.data);
      };

      this.eventSource.onerror = (error: any) => {
        observer.error(error);
        this.close();
      };

      // Cleanup when the subscriber unsubscribes
      return () => this.close();
    });
  }

  /**
   * Closes the underlying EventSource if it exists.
   */
  close(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = undefined;
    }
  }
}
