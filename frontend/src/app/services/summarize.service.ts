import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service responsible for communicating with the AI Orchestrator summarization endpoint.
 * It sends a plain text payload and expects a summarized string in response.
 */
@Injectable({ providedIn: 'root' })
export class SummarizeService {
  private readonly baseUrl = '/api/summarize';

  constructor(private http: HttpClient) {}

  /**
   * Sends the document content to the backend for summarization.
   * @param content The raw document text to be summarized.
   * @returns An Observable emitting the summarized text.
   */
  summarize(content: string): Observable<string> {
    return this.http.post<string>(this.baseUrl, { content });
  }
}
