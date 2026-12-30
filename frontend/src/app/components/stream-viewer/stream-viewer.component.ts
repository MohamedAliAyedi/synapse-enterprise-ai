import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { StreamService } from '../../services/stream.service';

/**
 * Component that displays a live stream of AI responses.
 *
 * The component subscribes to the `StreamService` and appends each incoming
 * message to the displayed output. A bug existed where the subscription was
 * never unsubscribed and the underlying SSE connection remained open after
 * the component was removed from the view. This caused duplicate streams and
 * unnecessary network usage. The fix adds `OnDestroy` handling that calls
 * `StreamService.disconnect()` and unsubscribes from the observable.
 */
@Component({
  selector: 'app-stream-viewer',
  templateUrl: './stream-viewer.component.html',
  styleUrls: ['./stream-viewer.component.css']
})
export class StreamViewerComponent implements OnInit, OnDestroy {
  @Input() streamUrl!: string;

  /** Holds the concatenated stream output for display. */
  public output = '';

  private subscription?: Subscription;

  constructor(private readonly streamService: StreamService) {}

  ngOnInit(): void {
    if (!this.streamUrl) {
      console.error('streamUrl input is required for StreamViewerComponent');
      return;
    }
    this.subscription = this.streamService.connect(this.streamUrl).subscribe({
      next: (msg: string) => {
        this.output += msg;
      },
      error: (err) => {
        console.error('Streaming error:', err);
        this.output += '\n[Error receiving stream]';
      },
      complete: () => {
        console.log('Streaming completed');
      }
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe from the observable to avoid memory leaks.
    this.subscription?.unsubscribe();
    // Ensure the SSE connection is closed.
    this.streamService.disconnect();
  }
}
