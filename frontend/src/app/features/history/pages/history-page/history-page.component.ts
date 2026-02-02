import { Component, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../../environments/environment';
import { HistoryEntry } from '../../../../models/history.model';
import { HistoryCardComponent } from '../../components/history-card/history-card.component';

@Component({
  selector: 'app-history-page',
  standalone: true,
  imports: [HistoryCardComponent, RouterLink],
  template: `
    <div class="history-container">
      <h1>Interview History</h1>

      @if (loading) {
        <div class="loading">Loading history...</div>
      } @else if (entries.length === 0) {
        <div class="empty">
          <p>No interview history yet.</p>
          <a routerLink="/setup" class="btn">Start Your First Interview</a>
        </div>
      } @else {
        <div class="history-grid">
          @for (entry of entries; track entry.sessionId) {
            <app-history-card [entry]="entry" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .history-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem 1rem;
    }

    h1 {
      color: #fff;
      margin-bottom: 1.5rem;
      font-size: 1.75rem;
    }

    .loading {
      text-align: center;
      color: #999;
      padding: 2rem;
    }

    .empty {
      text-align: center;
      padding: 4rem 1rem;
      color: #999;
    }

    .empty p {
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }

    .btn {
      display: inline-block;
      background: #e94560;
      color: #fff;
      padding: 0.75rem 2rem;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
    }

    .history-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }
  `],
})
export class HistoryPageComponent implements OnInit {
  private http = inject(HttpClient);

  entries: HistoryEntry[] = [];
  loading = true;

  ngOnInit(): void {
    this.http
      .get<HistoryEntry[]>(`${environment.apiUrl}/interview/history`)
      .subscribe({
        next: (entries) => {
          this.entries = entries;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }
}
