import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChatMessage, ChatRequest, ChatResponse } from '../../models/chat.model';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private sessionIdSubject = new BehaviorSubject<string | null>(null);

  messages$ = this.messagesSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();
  sessionId$ = this.sessionIdSubject.asObservable();

  constructor(private http: HttpClient) {}

  sendMessage(content: string): void {
    const userMessage: ChatMessage = {
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    this.messagesSubject.next([...this.messagesSubject.value, userMessage]);
    this.loadingSubject.next(true);

    const request: ChatRequest = {
      message: content,
      sessionId: this.sessionIdSubject.value ?? undefined,
    };

    this.http
      .post<ChatResponse>(`${environment.apiUrl}/chat`, request)
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (response) => {
          this.sessionIdSubject.next(response.sessionId);
          const assistantMessage: ChatMessage = {
            role: 'assistant',
            content: response.message,
            timestamp: response.timestamp,
          };
          this.messagesSubject.next([
            ...this.messagesSubject.value,
            assistantMessage,
          ]);
        },
        error: (err) => {
          const errorMessage: ChatMessage = {
            role: 'assistant',
            content: 'Sorry, something went wrong. Please try again.',
            timestamp: Date.now(),
          };
          this.messagesSubject.next([
            ...this.messagesSubject.value,
            errorMessage,
          ]);
          console.error('Chat error:', err);
        },
      });
  }

  clearMessages(): void {
    this.messagesSubject.next([]);
    this.sessionIdSubject.next(null);
  }
}
