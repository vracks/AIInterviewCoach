import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RoleCardComponent } from '../../components/role-card/role-card.component';
import { DifficultySelectorComponent } from '../../components/difficulty-selector/difficulty-selector.component';
import { InterviewService } from '../../../../core/services/interview.service';
import {
  InterviewRole,
  DifficultyLevel,
  RoleOption,
} from '../../../../models/interview.model';

@Component({
  selector: 'app-setup-page',
  standalone: true,
  imports: [RoleCardComponent, DifficultySelectorComponent],
  template: `
    <div class="setup-container">
      <div class="hero">
        <h1>Start Your Interview</h1>
        <p>Choose a role and difficulty level to begin practicing</p>
      </div>

      <section class="section">
        <h2>Select Role</h2>
        <div class="roles-grid">
          @for (role of roles; track role.value) {
            <app-role-card
              [role]="role"
              [selected]="selectedRole === role.value"
              (select)="onRoleSelect($event)"
            />
          }
        </div>
      </section>

      <section class="section">
        <h2>Select Difficulty</h2>
        <app-difficulty-selector
          [selected]="selectedDifficulty"
          (select)="onDifficultySelect($event)"
        />
      </section>

      <div class="actions">
        <button
          class="start-btn"
          [disabled]="!selectedRole || !selectedDifficulty || starting"
          (click)="startInterview()"
        >
          {{ starting ? 'Starting...' : 'Start Interview' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .setup-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem 1rem;
    }

    .hero {
      text-align: center;
      margin-bottom: 2.5rem;
    }

    .hero h1 {
      font-size: 2rem;
      color: #fff;
      margin-bottom: 0.5rem;
    }

    .hero p {
      color: #999;
      font-size: 1.1rem;
    }

    .section {
      margin-bottom: 2rem;
    }

    .section h2 {
      font-size: 1.1rem;
      color: #ccc;
      margin-bottom: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .roles-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
    }

    .actions {
      text-align: center;
      margin-top: 2rem;
    }

    .start-btn {
      background: #e94560;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 1rem 3rem;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }

    .start-btn:hover:not(:disabled) {
      background: #c73550;
    }

    .start-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 600px) {
      .roles-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class SetupPageComponent {
  private interviewService = inject(InterviewService);
  private router = inject(Router);

  selectedRole: InterviewRole | null = null;
  selectedDifficulty: DifficultyLevel | null = null;
  starting = false;

  roles: RoleOption[] = [
    {
      value: 'JAVA_DEVELOPER',
      label: 'Java Developer',
      description: 'Core Java, Spring Boot, JVM internals, design patterns',
      icon: '\u2615',
    },
    {
      value: 'BACKEND_ENGINEER',
      label: 'Backend Engineer',
      description: 'APIs, databases, system design, DevOps',
      icon: '\u2699\uFE0F',
    },
    {
      value: 'ML_ENGINEER',
      label: 'ML Engineer',
      description: 'Machine learning, deep learning, MLOps',
      icon: '\uD83E\uDDE0',
    },
  ];

  onRoleSelect(role: RoleOption): void {
    this.selectedRole = role.value;
  }

  onDifficultySelect(difficulty: DifficultyLevel): void {
    this.selectedDifficulty = difficulty;
  }

  startInterview(): void {
    if (!this.selectedRole || !this.selectedDifficulty) return;

    this.starting = true;
    this.interviewService
      .startInterview(this.selectedRole, this.selectedDifficulty)
      .subscribe({
        next: () => {
          this.router.navigate(['/chat']);
        },
        error: (err) => {
          console.error('Failed to start interview:', err);
          this.starting = false;
        },
      });
  }
}
