import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of, Subject } from 'rxjs';
import { StreamViewerComponent } from './stream-viewer.component';
import { StreamSseWrapper } from '../../services/stream-sse.wrapper';
import { CommonModule } from '@angular/common';

/**
 * Mock implementation of StreamSseWrapper that allows us to emit error events
 * on demand. The real wrapper streams Server‑Sent Events and forwards errors
 * through an Observable. For the purpose of this unit test we only need the
 * error handling behaviour.
 */
class MockStreamSseWrapper {
  private errorSubject = new Subject<Error>();
  // The component subscribes to this observable to receive errors.
  error$ = this.errorSubject.asObservable();

  // In the real wrapper this would open an EventSource. Here we just expose
  // a method to trigger an error.
  triggerError(error: Error) {
    this.errorSubject.next(error);
  }

  // The component also calls `connect` to start streaming. We return a dummy
  // observable because the actual data stream is not relevant for the error
  // handling test.
  connect(_url: string) {
    return of();
  }
}

describe('StreamViewerComponent (error handling)', () => {
  let component: StreamViewerComponent;
  let fixture: ComponentFixture<StreamViewerComponent>;
  let mockWrapper: MockStreamSseWrapper;

  beforeEach(async () => {
    mockWrapper = new MockStreamSseWrapper();

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [StreamViewerComponent],
      providers: [{ provide: StreamSseWrapper, useValue: mockWrapper }]
    }).compileComponents();

    fixture = TestBed.createComponent(StreamViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should display an error notification when the SSE wrapper emits an error', () => {
    const testError = new Error('Test SSE error');
    // Simulate an error coming from the wrapper
    mockWrapper.triggerError(testError);
    // Run change detection so the component updates its view
    fixture.detectChanges();

    const errorEl = fixture.debugElement.query(By.css('.error-notification'));
    expect(errorEl).toBeTruthy('Error notification element should exist');
    expect(errorEl.nativeElement.textContent).toContain('Test SSE error');
  });
});