import { Component, ElementRef, ViewChild, AfterViewChecked, inject, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { InterviewService } from '../../../../core/services/interview.service';
import { MessageBubbleComponent } from '../../components/message-bubble/message-bubble.component';
import { ChatInputComponent } from '../../components/chat-input/chat-input.component';
import { ChatActionsComponent } from '../../components/chat-actions/chat-actions.component';
import { ScoreCardComponent } from '../../components/score-card/score-card.component';
import { ImproveAnswerComponent } from '../../components/improve-answer/improve-answer.component';
import { AnswerScore } from '../../../../models/score.model';

@Component({
  selector: 'app-chat-page',
  standalone: true,
  imports: [
    AsyncPipe,
    MessageBubbleComponent,
    ChatInputComponent,
    ChatActionsComponent,
    ScoreCardComponent,
    ImproveAnswerComponent,
  ],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        @if (interviewService.currentState.role) {
          <span class="badge">{{ interviewService.currentState.role }}</span>
          <span class="badge difficulty">{{ interviewService.currentState.difficulty }}</span>
        }
      </div>
      <div class="messages" #messagesContainer>
        @for (message of messages$ | async; track $index) {
          <app-message-bubble [message]="message" />
        }
        @if (lastScore) {
          <app-score-card [score]="lastScore" />
        }
        @if (improvedAnswer) {
          <app-improve-answer
            [originalAnswer]="improvedOriginal"
            [improvedAnswer]="improvedAnswer"
            [explanation]="improvedExplanation"
          />
        }
        @if (loading$ | async) {
          <div class="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        }
      </div>
      <app-chat-actions
        [disabled]="!!(loading$ | async) || !hasUserMessages"
        (scoreAnswer)="onScoreAnswer()"
        (improveAnswer)="onImproveAnswer()"
        (viewSummary)="onViewSummary()"
      />
      <app-chat-input
        [disabled]="!!(loading$ | async)"
        (messageSent)="onSend($event)"
      />
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 60px);
      max-width: 800px;
      margin: 0 auto;
      padding: 1rem;
    }

    .chat-header {
      display: flex;
      gap: 0.5rem;
      padding: 0.5rem 0;
    }

    .badge {
      background: #16213e;
      color: #ccc;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
    }

    .badge.difficulty {
      background: #e94560;
      color: #fff;
    }

    .messages {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      padding: 1rem 0;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
      padding: 0.75rem 1rem;
      background: #16213e;
      border-radius: 12px;
      width: fit-content;
      margin-bottom: 0.75rem;
    }

    .typing-indicator span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #e94560;
      animation: bounce 1.4s infinite ease-in-out;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }
  `],
})
export class ChatPageComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  interviewService = inject(InterviewService);
  private router = inject(Router);

  messages$ = this.interviewService.state$.pipe(map((s) => s.messages));
  loading$ = this.interviewService.state$.pipe(map((s) => s.loading));

  lastScore: AnswerScore | null = null;
  improvedAnswer = '';
  improvedOriginal = '';
  improvedExplanation = '';

  get hasUserMessages(): boolean {
    return this.interviewService.currentState.messages.some(
      (m) => m.role === 'user'
    );
  }

  ngOnInit(): void {
    if (!this.interviewService.currentState.active) {
      this.router.navigate(['/setup']);
    }
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  onSend(message: string): void {
    this.lastScore = null;
    this.improvedAnswer = '';
    this.interviewService.sendMessage(message);
  }

  onScoreAnswer(): void {
    this.lastScore = null;
    this.interviewService.scoreLastAnswer().subscribe({
      next: (res) => {
        this.lastScore = res.score;
      },
      error: (err) => console.error('Score error:', err),
    });
  }

  onImproveAnswer(): void {
    const msgs = this.interviewService.currentState.messages;
    const lastUserMsg = [...msgs].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    this.improvedAnswer = '';
    this.interviewService.improveAnswer(lastUserMsg.content).subscribe({
      next: (res) => {
        this.improvedOriginal = lastUserMsg.content;
        this.improvedAnswer = res.improvedAnswer;
        this.improvedExplanation = res.explanation;
      },
      error: (err) => console.error('Improve error:', err),
    });
  }

  onViewSummary(): void {
    const sessionId = this.interviewService.currentState.sessionId;
    if (sessionId) {
      this.router.navigate(['/summary', sessionId]);
    }
  }

  private scrollToBottom(): void {
    const el = this.messagesContainer?.nativeElement;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }
}
