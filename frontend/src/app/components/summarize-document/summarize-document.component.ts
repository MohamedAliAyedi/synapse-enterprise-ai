import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SummarizeService } from '../../services/summarize.service';

/**
 * Component providing a simple UI to submit a document for summarization.
 * It demonstrates the new SummarizeService and binds user input to the backend.
 */
@Component({
  selector: 'app-summarize-document',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './summarize-document.component.html',
  styleUrls: ['./summarize-document.component.css']
})
export class SummarizeDocumentComponent {
  /** Reactive signal holding the user‑provided document text. */
  documentText = signal('');

  /** Reactive signal for the summarization result. */
  summaryResult = signal<string | null>(null);

  /** Reactive signal indicating loading state. */
  loading = signal(false);

  constructor(private summarizeService: SummarizeService) {}

  /**
   * Called when the user submits the form.
   * Triggers the summarization request and updates UI signals.
   */
  onSubmit(): void {
    const text = this.documentText();
    if (!text.trim()) {
      return;
    }
    this.loading.set(true);
    this.summarizeService.summarize(text).subscribe({
      next: (summary) => {
        this.summaryResult.set(summary);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Summarization failed', err);
        this.summaryResult.set('Error occurred while summarizing.');
        this.loading.set(false);
      }
    });
  }
}
