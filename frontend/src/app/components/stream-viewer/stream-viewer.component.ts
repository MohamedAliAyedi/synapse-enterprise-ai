import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { StreamService } from '../../services/stream.service';

/**
 * StreamViewerComponent
 * ---------------------
 * Displays a live streaming summary received from the backend via Server‑Sent Events.
 *
 * Style improvements in this commit:
 *   • Alphabetical import ordering.
 *   • Explicit return types for lifecycle hooks.
 *   • Consistent single‑quote usage.
 *   • Added JSDoc comment block.
 */
@Component({
  selector: 'app-stream-viewer',
  templateUrl: './stream-viewer.component.html',
  styleUrls: ['./stream-viewer.component.css'],
})
export class StreamViewerComponent implements OnInit, OnDestroy {
  /** Endpoint to which the streaming request is sent (e.g., '/api/stream/summarize') */
  @Input() endpoint = '';

  /** Accumulated summary text received from the SSE stream */
  summary = '';

  private subscription?: Subscription;

  constructor(private readonly streamService: StreamService) {}

  ngOnInit(): void {
    if (this.endpoint) {
      this.subscription = this.streamService
        .stream(this.endpoint)
        .subscribe({
          next: (chunk: string): void => {
            this.summary += chunk;
          },
          error: (err: unknown): void => {
            console.error('Streaming error:', err);
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
