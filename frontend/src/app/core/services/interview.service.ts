import { Injectable, inject, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChatMessage, ChatResponse } from '../../models/chat.model';
import {
  StartInterviewRequest,
  StartInterviewResponse,
  InterviewRole,
  DifficultyLevel,
} from '../../models/interview.model';
import { ScoreResponse, ImproveAnswerResponse } from '../../models/score.model';

export interface InterviewState {
  sessionId: string | null;
  role: InterviewRole | null;
  difficulty: DifficultyLevel | null;
  messages: ChatMessage[];
  loading: boolean;
  active: boolean;
}

const INITIAL_STATE: InterviewState = {
  sessionId: null,
  role: null,
  difficulty: null,
  messages: [],
  loading: false,
  active: false,
};

@Injectable({
  providedIn: 'root',
})
export class InterviewService {
  private stateSubject = new BehaviorSubject<InterviewState>(INITIAL_STATE);
  state$ = this.stateSubject.asObservable();

  private zone = inject(NgZone);

  constructor(private http: HttpClient) {}

  get currentState(): InterviewState {
    return this.stateSubject.value;
  }

  startInterview(
    role: InterviewRole,
    difficulty: DifficultyLevel
  ): Observable<StartInterviewResponse> {
    this.updateState({ loading: true });

    const request: StartInterviewRequest = { role, difficulty };
    return this.http
      .post<StartInterviewResponse>(
        `${environment.apiUrl}/interview/start`,
        request
      )
      .pipe(
        tap((response) => {
          const firstMessage: ChatMessage = {
            role: 'assistant',
            content: response.firstQuestion,
            timestamp: Date.now(),
          };
          this.updateState({
            sessionId: response.sessionId,
            role: response.role,
            difficulty: response.difficulty,
            messages: [firstMessage],
            loading: false,
            active: true,
          });
        })
      );
  }

  sendMessage(content: string): void {
    const state = this.currentState;
    if (!state.sessionId) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    this.updateState({
      messages: [...state.messages, userMessage],
      loading: true,
    });

    this.http
      .post<ChatResponse>(`${environment.apiUrl}/interview/message`, {
        message: content,
        sessionId: state.sessionId,
      })
      .subscribe({
        next: (response) => {
          const assistantMessage: ChatMessage = {
            role: 'assistant',
            content: response.message,
            timestamp: response.timestamp,
          };
          this.updateState({
            messages: [...this.currentState.messages, assistantMessage],
            loading: false,
          });
        },
        error: (err) => {
          console.error('Interview message error:', err);
          const errorMessage: ChatMessage = {
            role: 'assistant',
            content: 'Sorry, something went wrong. Please try again.',
            timestamp: Date.now(),
          };
          this.updateState({
            messages: [...this.currentState.messages, errorMessage],
            loading: false,
          });
        },
      });
  }

  sendMessageStream(content: string): void {
    const state = this.currentState;
    if (!state.sessionId) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const assistantPlaceholder: ChatMessage = {
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    this.updateState({
      messages: [...state.messages, userMessage, assistantPlaceholder],
      loading: true,
    });

    const url =
      `${environment.apiUrl}/interview/message/stream` +
      `?sessionId=${encodeURIComponent(state.sessionId)}` +
      `&message=${encodeURIComponent(content)}`;

    const eventSource = new EventSource(url);
    let accumulated = '';

    eventSource.onmessage = (event) => {
      this.zone.run(() => {
        accumulated += event.data;
        const msgs = [...this.currentState.messages];
        msgs[msgs.length - 1] = {
          ...msgs[msgs.length - 1],
          content: accumulated,
        };
        this.updateState({ messages: msgs });
      });
    };

    eventSource.onerror = () => {
      this.zone.run(() => {
        eventSource.close();
        this.updateState({ loading: false });
      });
    };
  }

  endInterview(): Observable<void> {
    const sessionId = this.currentState.sessionId;
    if (!sessionId) return new Observable((sub) => sub.complete());

    return this.http
      .delete<void>(`${environment.apiUrl}/interview/${sessionId}`)
      .pipe(tap(() => this.updateState(INITIAL_STATE)));
  }

  scoreLastAnswer(): Observable<ScoreResponse> {
    const sessionId = this.currentState.sessionId;
    if (!sessionId) throw new Error('No active session');

    this.updateState({ loading: true });
    return this.http
      .post<ScoreResponse>(
        `${environment.apiUrl}/interview/${sessionId}/score`,
        {}
      )
      .pipe(tap(() => this.updateState({ loading: false })));
  }

  improveAnswer(originalAnswer: string): Observable<ImproveAnswerResponse> {
    const sessionId = this.currentState.sessionId;
    if (!sessionId) throw new Error('No active session');

    this.updateState({ loading: true });
    return this.http
      .post<ImproveAnswerResponse>(
        `${environment.apiUrl}/interview/improve`,
        { sessionId, originalAnswer }
      )
      .pipe(tap(() => this.updateState({ loading: false })));
  }

  resetState(): void {
    this.updateState(INITIAL_STATE);
  }

  private updateState(partial: Partial<InterviewState>): void {
    this.stateSubject.next({ ...this.currentState, ...partial });
  }
}
