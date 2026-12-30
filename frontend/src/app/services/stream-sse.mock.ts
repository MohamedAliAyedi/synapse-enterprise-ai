import { Injectable } from '@angular/core';
import { Observable, of, throwError, concat, delay } from 'rxjs';

/**
 * Mock implementation of StreamSseHandler used in unit tests.
 * It emits a sequence of events and optionally throws an error after a given index.
 */
@Injectable()
export class MockStreamSseHandler {
  constructor(private events: string[] = [], private errorAfter?: number) {}

  /**
   * Simulate an SSE stream.
   * @param url The endpoint URL (ignored in the mock)
   * @returns Observable that emits the provided events in order and optionally errors.
   */
  getStream(url: string): Observable<string> {
    // If an error index is specified, emit events up to that index and then error.
    if (this.errorAfter !== undefined && this.errorAfter < this.events.length) {
      const successEvents = this.events.slice(0, this.errorAfter);
      const errorEvent$ = throwError(() => new Error('SSE error')).pipe(delay(10));
      return concat(
        ...successEvents.map((e) => of(e).pipe(delay(10))),
        errorEvent$
      );
    }
    return concat(...this.events.map((e) => of(e).pipe(delay(10))));
  }
}
