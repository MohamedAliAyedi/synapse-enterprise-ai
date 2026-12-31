import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StreamSseWrapper } from './stream-sse.wrapper';

/**
 * High‑level service used by UI components to start a streaming AI request.
 *
 * The service is deliberately thin – it only builds the request URL and
 * delegates the SSE connection handling to `StreamSseWrapper`.  This separation
 * makes the streaming logic easier to test and to reuse across different
 * components.
 */
@Injectable({
  providedIn: 'root'
})
export class StreamService {
  constructor(private readonly sseWrapper: StreamSseWrapper) {}

  /**
   * Initiates a Server‑Sent Events stream for the supplied prompt.
   *
   * @param prompt The user prompt that will be sent to the AI orchestrator.
   * @returns Observable emitting raw string chunks from the backend.
   */
  startStreaming(prompt: string): Observable<string> {
    const encodedPrompt = encodeURIComponent(prompt);
    const url = `/api/stream?prompt=${encodedPrompt}`;
    return this.sseWrapper.connect(url);
  }
}
