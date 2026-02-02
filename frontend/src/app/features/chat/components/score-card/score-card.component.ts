import { Component, Input } from '@angular/core';
import { AnswerScore } from '../../../../models/score.model';

@Component({
  selector: 'app-score-card',
  standalone: true,
  template: `
    <div class="score-card">
      <div class="overall">
        <div class="score-circle" [style.--score-color]="getScoreColor(score.overallScore)">
          <span class="score-value">{{ score.overallScore }}</span>
          <span class="score-label">/10</span>
        </div>
      </div>

      <div class="breakdown">
        @for (item of breakdownItems; track item.label) {
          <div class="bar-item">
            <span class="bar-label">{{ item.label }}</span>
            <div class="bar-track">
              <div
                class="bar-fill"
                [style.width.%]="item.value * 10"
                [style.background]="getScoreColor(item.value)"
              ></div>
            </div>
            <span class="bar-value">{{ item.value }}</span>
          </div>
        }
      </div>

      <div class="feedback">
        <p>{{ score.feedback }}</p>
      </div>

      @if (score.strengths.length) {
        <div class="list-section">
          <h4>Strengths</h4>
          <ul>
            @for (s of score.strengths; track s) {
              <li>{{ s }}</li>
            }
          </ul>
        </div>
      }

      @if (score.improvements.length) {
        <div class="list-section">
          <h4>Areas to Improve</h4>
          <ul>
            @for (i of score.improvements; track i) {
              <li>{{ i }}</li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  styles: [`
    .score-card {
      background: #16213e;
      border-radius: 12px;
      padding: 1.25rem;
      margin-bottom: 0.75rem;
      max-width: 80%;
    }

    .overall {
      text-align: center;
      margin-bottom: 1rem;
    }

    .score-circle {
      display: inline-flex;
      align-items: baseline;
      gap: 2px;
    }

    .score-value {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--score-color, #e94560);
    }

    .score-label {
      font-size: 1rem;
      color: #999;
    }

    .breakdown {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .bar-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .bar-label {
      width: 120px;
      font-size: 0.8rem;
      color: #ccc;
    }

    .bar-track {
      flex: 1;
      height: 8px;
      background: #0a0a23;
      border-radius: 4px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.5s ease;
    }

    .bar-value {
      width: 24px;
      text-align: right;
      font-size: 0.8rem;
      color: #ccc;
    }

    .feedback {
      padding: 0.75rem;
      background: #0f3460;
      border-radius: 8px;
      margin-bottom: 0.75rem;
    }

    .feedback p {
      font-size: 0.9rem;
      color: #eee;
      line-height: 1.5;
    }

    .list-section {
      margin-bottom: 0.5rem;
    }

    .list-section h4 {
      font-size: 0.85rem;
      color: #e94560;
      margin-bottom: 0.25rem;
    }

    .list-section ul {
      list-style: none;
      padding: 0;
    }

    .list-section li {
      font-size: 0.85rem;
      color: #ccc;
      padding: 0.15rem 0;
    }

    .list-section li::before {
      content: '\u2022 ';
      color: #e94560;
    }
  `],
})
export class ScoreCardComponent {
  @Input({ required: true }) score!: AnswerScore;

  get breakdownItems() {
    return [
      { label: 'Technical Accuracy', value: this.score.technicalAccuracy },
      { label: 'Completeness', value: this.score.completeness },
      { label: 'Clarity', value: this.score.clarity },
      { label: 'Depth', value: this.score.depth },
    ];
  }

  getScoreColor(score: number): string {
    if (score >= 8) return '#4ade80';
    if (score >= 6) return '#facc15';
    if (score >= 4) return '#fb923c';
    return '#f87171';
  }
}
