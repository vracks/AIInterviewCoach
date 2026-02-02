import { Component, Input } from '@angular/core';
import { QuestionBreakdown } from '../../../../models/score.model';

@Component({
  selector: 'app-score-chart',
  standalone: true,
  template: `
    <div class="chart">
      @for (q of questions; track $index) {
        <div class="chart-bar">
          <div class="bar-label">Q{{ $index + 1 }}</div>
          <div class="bar-track">
            <div
              class="bar-fill"
              [style.width.%]="q.score.overallScore * 10"
              [style.background]="getColor(q.score.overallScore)"
            ></div>
          </div>
          <div class="bar-score">{{ q.score.overallScore }}/10</div>
        </div>
      }
    </div>
  `,
  styles: [`
    .chart {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .chart-bar {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .bar-label {
      width: 30px;
      font-size: 0.85rem;
      font-weight: 600;
      color: #ccc;
    }

    .bar-track {
      flex: 1;
      height: 24px;
      background: #0a0a23;
      border-radius: 12px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: 12px;
      transition: width 0.8s ease;
    }

    .bar-score {
      width: 45px;
      font-size: 0.85rem;
      color: #ccc;
      text-align: right;
    }
  `],
})
export class ScoreChartComponent {
  @Input({ required: true }) questions!: QuestionBreakdown[];

  getColor(score: number): string {
    if (score >= 8) return '#4ade80';
    if (score >= 6) return '#facc15';
    if (score >= 4) return '#fb923c';
    return '#f87171';
  }
}
