import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { HistoryEntry } from '../../../../models/history.model';

@Component({
  selector: 'app-history-card',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="history-card">
      <div class="card-header">
        <span class="role">{{ entry.role }}</span>
        <span class="difficulty" [class]="entry.difficulty.toLowerCase()">
          {{ entry.difficulty }}
        </span>
      </div>
      <div class="card-body">
        <p>{{ entry.questionCount }} questions</p>
        <p class="date">{{ entry.createdAt | date: 'medium' }}</p>
      </div>
      <div class="card-actions">
        <a [routerLink]="['/summary', entry.sessionId]" class="view-btn">
          View Summary
        </a>
      </div>
    </div>
  `,
  styles: [`
    .history-card {
      background: #16213e;
      border-radius: 12px;
      padding: 1.25rem;
      transition: transform 0.2s;
    }

    .history-card:hover {
      transform: translateY(-2px);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .role {
      font-weight: 600;
      color: #fff;
      font-size: 0.95rem;
    }

    .difficulty {
      padding: 0.2rem 0.6rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .easy { background: rgba(74, 222, 128, 0.2); color: #4ade80; }
    .medium { background: rgba(250, 204, 21, 0.2); color: #facc15; }
    .hard { background: rgba(248, 113, 113, 0.2); color: #f87171; }

    .card-body p {
      color: #999;
      font-size: 0.85rem;
      margin-bottom: 0.25rem;
    }

    .date {
      font-size: 0.8rem;
    }

    .card-actions {
      margin-top: 0.75rem;
    }

    .view-btn {
      color: #e94560;
      font-size: 0.85rem;
      text-decoration: none;
      font-weight: 500;
    }

    .view-btn:hover {
      text-decoration: underline;
    }
  `],
})
export class HistoryCardComponent {
  @Input({ required: true }) entry!: HistoryEntry;
}
