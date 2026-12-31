import { TestBed } from '@angular/core/testing';
import { StreamSseHandler } from './stream-sse.handler';
import { Observable } from 'rxjs';

/**
 * Mock implementation of the browser's EventSource used for unit testing.
 * It allows us to manually trigger message and error events.
 */
class MockEventSource {
  public onmessage: ((e: MessageEvent) => void) | null = null;
  public onerror: ((e: any) => void) | null = null;
  public readyState = 0; // CONNECTING
  constructor(public readonly url: string) {}
  public close() {
    this.readyState = 2; // CLOSED
  }
  // Helper methods for the test to simulate events.
  triggerMessage(data: string) {
    if (this.onmessage) {
      this.onmessage(new MessageEvent('message', { data }));
    }
  }
  triggerError(error: any) {
    if (this.onerror) {
      this.onerror(error);
    }
  }
}

describe('StreamSseHandler', () => {
  let handler: StreamSseHandler;
  let originalEventSource: any;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    handler = TestBed.inject(StreamSseHandler);
    // Replace the global EventSource with our mock.
    originalEventSource = (window as any).EventSource;
    (window as any).EventSource = MockEventSource;
  });

  afterEach(() => {
    // Restore the original EventSource implementation.
    (window as any).EventSource = originalEventSource;
  });

  it('should emit data events from the SSE stream', (done) => {
    const testUrl = 'http://localhost/stream';
    const observable: Observable<string> = handler.connect(testUrl);
    const mockEs = (window as any).EventSource.instances?.[0] as MockEventSource;
    // Subscribe and expect a single message.
    observable.subscribe({
      next: (data) => {
        expect(data).toBe('hello world');
        done();
      },
      error: () => fail('should not error'),
    });
    // Simulate a message from the server.
    mockEs.triggerMessage('hello world');
  });

  it('should propagate errors and close the EventSource', (done) => {
    const testUrl = 'http://localhost/stream';
    const observable: Observable<string> = handler.connect(testUrl);
    const mockEs = (window as any).EventSource.instances?.[0] as MockEventSource;
    observable.subscribe({
      next: () => fail('should not receive data'),
      error: (err) => {
        expect(err).toBeTruthy();
        expect(err.message).toContain('SSE connection error');
        // After error, the EventSource must be closed.
        expect(mockEs.readyState).toBe(2); // CLOSED
        done();
      },
    });
    // Simulate an error condition.
    mockEs.triggerError(new Error('network failure'));
  });
});
