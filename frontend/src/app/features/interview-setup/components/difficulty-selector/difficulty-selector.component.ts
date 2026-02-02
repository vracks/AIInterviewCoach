import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DifficultyLevel, DifficultyOption } from '../../../../models/interview.model';

@Component({
  selector: 'app-difficulty-selector',
  standalone: true,
  template: `
    <div class="difficulty-group">
      @for (option of options; track option.value) {
        <button
          class="difficulty-btn"
          [class.selected]="selected === option.value"
          (click)="select.emit(option.value)"
        >
          <span class="label">{{ option.label }}</span>
          <span class="desc">{{ option.description }}</span>
        </button>
      }
    </div>
  `,
  styles: [`
    .difficulty-group {
      display: flex;
      gap: 1rem;
    }

    .difficulty-btn {
      flex: 1;
      background: #16213e;
      border: 2px solid transparent;
      border-radius: 8px;
      padding: 1rem;
      color: #eee;
      cursor: pointer;
      transition: all 0.2s;
      text-align: center;
    }

    .difficulty-btn:hover {
      border-color: #e94560;
    }

    .difficulty-btn.selected {
      border-color: #e94560;
      background: #1a1a2e;
    }

    .label {
      display: block;
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .desc {
      display: block;
      font-size: 0.8rem;
      color: #999;
    }
  `],
})
export class DifficultySelectorComponent {
  @Input() selected: DifficultyLevel | null = null;
  @Output() select = new EventEmitter<DifficultyLevel>();

  options: DifficultyOption[] = [
    { value: 'EASY', label: 'Easy', description: 'Fundamentals & basics' },
    { value: 'MEDIUM', label: 'Medium', description: 'Intermediate concepts' },
    { value: 'HARD', label: 'Hard', description: 'Advanced & system design' },
  ];
}
