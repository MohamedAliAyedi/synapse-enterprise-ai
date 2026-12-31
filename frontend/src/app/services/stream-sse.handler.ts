import { Injectable } from '@angular/core';
import { Observable, Subscriber } from 'rxjs';

/**
 * Service responsible for handling Server‑Sent Events (SSE) streams.
 * It creates an EventSource, forwards incoming messages to the subscriber
 * and correctly propagates error events. The EventSource is closed when the
 * subscription is unsubscribed or when an error occurs.
 */
@Injectable({
  providedIn: 'root',
})
export class StreamSseHandler {
  /**
   * Connects to an SSE endpoint and returns an Observable that emits the
   * raw data payload of each message.
   *
   * @param url The absolute URL of the SSE endpoint.
   */
  connect(url: string): Observable<string> {
    return new Observable<string>((observer: Subscriber<string>) => {
      // Create the EventSource with the proper "text/event-stream" MIME type.
      const eventSource = new EventSource(url);

      // Forward successful messages.
      eventSource.onmessage = (event: MessageEvent) => {
        observer.next(event.data);
      };

      // Propagate errors to the Observable chain and ensure cleanup.
      eventSource.onerror = (error: any) => {
        // Some browsers fire onerror repeatedly; guard against multiple emissions.
        if (!observer.closed) {
          observer.error(this._buildError(error, url));
        }
        // Close the connection to avoid resource leaks.
        eventSource.close();
      };

      // Cleanup logic when the subscriber unsubscribes.
      return () => {
        if (eventSource.readyState !== EventSource.CLOSED) {
          eventSource.close();
        }
      };
    });
  }

  /**
   * Normalises the raw error object from EventSource into a more useful Error.
   */
  private _buildError(rawError: any, url: string): Error {
    // EventSource does not expose HTTP status; we provide a generic message.
    const message = `SSE connection error to ${url}`;
    const err = new Error(message);
    // Attach the original error for debugging purposes.
    (err as any).original = rawError;
    return err;
  }
}
