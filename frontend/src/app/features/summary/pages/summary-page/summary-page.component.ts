import { Component, inject, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { SessionSummary } from '../../../../models/score.model';
import { ScoreChartComponent } from '../../components/score-chart/score-chart.component';

@Component({
  selector: 'app-summary-page',
  standalone: true,
  imports: [DecimalPipe, ScoreChartComponent, RouterLink],
  template: `
    @if (loading) {
      <div class="loading-container">
        <div class="spinner"></div>
        <p>Generating your interview summary...</p>
      </div>
    } @else if (summary) {
      <div class="summary-container">
        <h1>Interview Summary</h1>

        <div class="overall-score">
          <div class="big-score">{{ summary.averageScore | number: '1.1-1' }}</div>
          <div class="score-subtitle">Average Score</div>
        </div>

        <section class="section">
          <h2>Score Breakdown</h2>
          <app-score-chart [questions]="summary.questions" />
        </section>

        @for (q of summary.questions; track $index) {
          <section class="question-section">
            <h3>Question {{ $index + 1 }}</h3>
            <div class="qa">
              <p class="question-text">{{ q.question }}</p>
              <p class="answer-text">{{ q.answer }}</p>
            </div>
            <p class="q-feedback">{{ q.score.feedback }}</p>
          </section>
        }

        @if (summary.topStrengths.length) {
          <section class="section">
            <h2>Top Strengths</h2>
            <ul class="tag-list green">
              @for (s of summary.topStrengths; track s) {
                <li>{{ s }}</li>
              }
            </ul>
          </section>
        }

        @if (summary.areasToImprove.length) {
          <section class="section">
            <h2>Areas to Improve</h2>
            <ul class="tag-list yellow">
              @for (a of summary.areasToImprove; track a) {
                <li>{{ a }}</li>
              }
            </ul>
          </section>
        }

        <section class="section">
          <h2>Overall Feedback</h2>
          <p class="overall-feedback">{{ summary.overallFeedback }}</p>
        </section>

        <div class="actions">
          <a routerLink="/setup" class="btn">Start New Interview</a>
        </div>
      </div>
    } @else if (error) {
      <div class="error-container">
        <p>{{ error }}</p>
        <a routerLink="/setup" class="btn">Start New Interview</a>
      </div>
    }
  `,
  styles: [`
    .loading-container {
      text-align: center;
      padding: 4rem 1rem;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #16213e;
      border-top-color: #e94560;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .summary-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem 1rem;
    }

    h1 {
      text-align: center;
      color: #fff;
      margin-bottom: 1.5rem;
      font-size: 1.75rem;
    }

    .overall-score {
      text-align: center;
      margin-bottom: 2rem;
    }

    .big-score {
      font-size: 4rem;
      font-weight: 700;
      color: #e94560;
    }

    .score-subtitle {
      color: #999;
      font-size: 0.9rem;
    }

    .section {
      margin-bottom: 2rem;
    }

    h2 {
      font-size: 1.1rem;
      color: #ccc;
      margin-bottom: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .question-section {
      background: #16213e;
      border-radius: 12px;
      padding: 1.25rem;
      margin-bottom: 1rem;
    }

    h3 {
      color: #e94560;
      font-size: 0.9rem;
      margin-bottom: 0.75rem;
    }

    .qa {
      margin-bottom: 0.5rem;
    }

    .question-text {
      color: #eee;
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
      font-weight: 500;
    }

    .answer-text {
      color: #999;
      font-size: 0.85rem;
      font-style: italic;
    }

    .q-feedback {
      color: #ccc;
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .tag-list {
      list-style: none;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .tag-list li {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.85rem;
    }

    .tag-list.green li {
      background: rgba(74, 222, 128, 0.1);
      color: #4ade80;
      border: 1px solid rgba(74, 222, 128, 0.3);
    }

    .tag-list.yellow li {
      background: rgba(250, 204, 21, 0.1);
      color: #facc15;
      border: 1px solid rgba(250, 204, 21, 0.3);
    }

    .overall-feedback {
      color: #eee;
      font-size: 0.95rem;
      line-height: 1.6;
      padding: 1rem;
      background: #0f3460;
      border-radius: 8px;
    }

    .actions {
      text-align: center;
      margin-top: 2rem;
    }

    .btn {
      display: inline-block;
      background: #e94560;
      color: #fff;
      padding: 0.75rem 2rem;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      transition: background 0.2s;
    }

    .btn:hover {
      background: #c73550;
    }

    .error-container {
      text-align: center;
      padding: 4rem 1rem;
      color: #f87171;
    }

    .number {
      font-variant-numeric: tabular-nums;
    }
  `],
})
export class SummaryPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);

  summary: SessionSummary | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    const sessionId = this.route.snapshot.paramMap.get('sessionId');
    if (!sessionId) {
      this.router.navigate(['/setup']);
      return;
    }

    this.http
      .get(`${environment.apiUrl}/interview/${sessionId}/summary`, {
        responseType: 'text',
      })
      .subscribe({
        next: (response) => {
          try {
            let json = response;
            if (json.includes('```json')) {
              json = json.substring(json.indexOf('```json') + 7);
              json = json.substring(0, json.indexOf('```'));
            } else if (json.includes('```')) {
              json = json.substring(json.indexOf('```') + 3);
              json = json.substring(0, json.indexOf('```'));
            }
            this.summary = JSON.parse(json.trim());
          } catch {
            this.error = 'Failed to parse summary data.';
          }
          this.loading = false;
        },
        error: () => {
          this.error = 'Failed to load interview summary.';
          this.loading = false;
        },
      });
  }
}
