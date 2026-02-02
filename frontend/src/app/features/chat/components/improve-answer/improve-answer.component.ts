import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-improve-answer',
  standalone: true,
  template: `
    <div class="improve-container">
      <h4>Improved Answer</h4>
      <div class="columns">
        <div class="column original">
          <div class="col-label">Your Answer</div>
          <p>{{ originalAnswer }}</p>
        </div>
        <div class="column improved">
          <div class="col-label">Improved Version</div>
          <p>{{ improvedAnswer }}</p>
        </div>
      </div>
      @if (explanation) {
        <div class="explanation">
          <p>{{ explanation }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .improve-container {
      background: #16213e;
      border-radius: 12px;
      padding: 1.25rem;
      margin-bottom: 0.75rem;
      max-width: 90%;
    }

    h4 {
      color: #e94560;
      margin-bottom: 0.75rem;
      font-size: 0.95rem;
    }

    .columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 0.75rem;
    }

    .column {
      padding: 0.75rem;
      border-radius: 8px;
      background: #0a0a23;
    }

    .col-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #999;
      margin-bottom: 0.5rem;
    }

    .column p {
      font-size: 0.9rem;
      line-height: 1.5;
      color: #eee;
      white-space: pre-wrap;
    }

    .improved {
      border-left: 3px solid #4ade80;
    }

    .explanation {
      padding: 0.75rem;
      background: #0f3460;
      border-radius: 8px;
    }

    .explanation p {
      font-size: 0.85rem;
      color: #ccc;
      line-height: 1.5;
      white-space: pre-wrap;
    }
  `],
})
export class ImproveAnswerComponent {
  @Input({ required: true }) originalAnswer!: string;
  @Input({ required: true }) improvedAnswer!: string;
  @Input() explanation = '';
}
