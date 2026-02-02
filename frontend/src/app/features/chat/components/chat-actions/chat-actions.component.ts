import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-chat-actions',
  standalone: true,
  template: `
    <div class="actions">
      <button class="action-btn score" (click)="scoreAnswer.emit()" [disabled]="disabled">
        Score my answer
      </button>
      <button class="action-btn improve" (click)="improveAnswer.emit()" [disabled]="disabled">
        Improve my answer
      </button>
      <button class="action-btn summary" (click)="viewSummary.emit()" [disabled]="disabled">
        End &amp; Summary
      </button>
    </div>
  `,
  styles: [`
    .actions {
      display: flex;
      gap: 0.5rem;
      padding: 0.5rem 0;
      flex-wrap: wrap;
    }

    .action-btn {
      padding: 0.5rem 1rem;
      border: 1px solid;
      border-radius: 20px;
      background: transparent;
      color: #ccc;
      font-size: 0.8rem;
      cursor: pointer;
      transition: all 0.2s;
    }

    .action-btn:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .action-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .score {
      border-color: #facc15;
      color: #facc15;
    }
    .score:hover:not(:disabled) {
      background: rgba(250, 204, 21, 0.1);
    }

    .improve {
      border-color: #4ade80;
      color: #4ade80;
    }
    .improve:hover:not(:disabled) {
      background: rgba(74, 222, 128, 0.1);
    }

    .summary {
      border-color: #e94560;
      color: #e94560;
    }
    .summary:hover:not(:disabled) {
      background: rgba(233, 69, 96, 0.1);
    }
  `],
})
export class ChatActionsComponent {
  @Input() disabled = false;
  @Output() scoreAnswer = new EventEmitter<void>();
  @Output() improveAnswer = new EventEmitter<void>();
  @Output() viewSummary = new EventEmitter<void>();
}
