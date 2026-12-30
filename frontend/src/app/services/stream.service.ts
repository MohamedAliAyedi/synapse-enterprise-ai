import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';
import { StreamSseHandler } from './stream-sse.handler';

/**
 * Service responsible for orchestrating streaming interactions with the AI
 * orchestrator backend. It now delegates the low‑level SSE handling to
 * `StreamSseHandler`, which makes the service easier to unit‑test and keeps the
 * public API unchanged.
 */
@Injectable({
  providedIn: 'root',
})
export class StreamService {
  private readonly baseUrl = `${environment.apiUrl}/stream`;
  private sseHandler?: StreamSseHandler;
  private stream$?: Observable<string>;

  /**
   * Starts a streaming session for the given prompt.
   *
   * @param prompt The user prompt that will be sent to the backend.
   * @returns An Observable emitting streamed text fragments.
   */
  startStream(prompt: string): Observable<string> {
    const url = `${this.baseUrl}?prompt=${encodeURIComponent(prompt)}`;
    this.sseHandler = new StreamSseHandler(url);
    this.stream$ = this.sseHandler
      .connect()
      .pipe(
        // Share the same SSE connection among multiple subscribers.
        shareReplay({ bufferSize: 1, refCount: true }),
        // Convert low‑level errors into a domain‑specific message.
        catchError((err) => {
          console.error('StreamService error:', err);
          return throwError(() => new Error('Streaming connection failed'));
        })
      );
    return this.stream$;
  }

  /**
   * Terminates the current streaming session, if any.
   */
  stopStream(): void {
    this.sseHandler?.close();
    this.sseHandler = undefined;
    this.stream$ = undefined;
  }
}
