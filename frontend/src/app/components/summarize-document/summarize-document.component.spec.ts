import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { SummarizeDocumentComponent } from './summarize-document.component';
import { SummarizeService } from '../../services/summarize.service';
import { By } from '@angular/platform-browser';

/**
 * Unit tests for {@link SummarizeDocumentComponent}.
 *
 * The component presents a textarea for the user to paste a document and a button to trigger
 * summarization. When the button is clicked the {@link SummarizeService} is called and the
 * resulting summary is displayed.
 */
describe('SummarizeDocumentComponent', () => {
  let component: SummarizeDocumentComponent;
  let fixture: ComponentFixture<SummarizeDocumentComponent>;
  let mockService: jasmine.SpyObj<SummarizeService>;

  beforeEach(waitForAsync(() => {
    mockService = jasmine.createSpyObj('SummarizeService', ['summarize']);

    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [SummarizeDocumentComponent],
      providers: [{ provide: SummarizeService, useValue: mockService }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SummarizeDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should disable the summarize button when input is empty', () => {
    const button = fixture.debugElement.query(By.css('button')).nativeElement as HTMLButtonElement;
    expect(button.disabled).toBeTrue();
  });

  it('should call SummarizeService when button is clicked with valid input', () => {
    const sampleText = 'This is a long document that needs summarization.';
    const mockSummary = 'Short summary.';
    mockService.summarize.and.returnValue(of(mockSummary));

    // Fill textarea
    const textarea = fixture.debugElement.query(By.css('textarea')).nativeElement as HTMLTextAreaElement;
    textarea.value = sampleText;
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // Button should now be enabled
    const button = fixture.debugElement.query(By.css('button')).nativeElement as HTMLButtonElement;
    expect(button.disabled).toBeFalse();

    // Click the button
    button.click();
    fixture.detectChanges();

    expect(mockService.summarize).toHaveBeenCalledOnceWith(sampleText);
    // After async pipe resolves, the summary should appear in the DOM
    const summaryDiv = fixture.debugElement.query(By.css('.summary'));
    expect(summaryDiv.nativeElement.textContent).toContain(mockSummary);
  });

  it('should display an error message when the service fails', () => {
    const sampleText = 'Invalid input';
    const errorMessage = 'Service unavailable';
    mockService.summarize.and.returnValue(throwError(() => new Error(errorMessage)));

    const textarea = fixture.debugElement.query(By.css('textarea')).nativeElement as HTMLTextAreaElement;
    textarea.value = sampleText;
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button')).nativeElement as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    const errorDiv = fixture.debugElement.query(By.css('.error'));
    expect(errorDiv).toBeTruthy();
    expect(errorDiv.nativeElement.textContent).toContain(errorMessage);
  });
});