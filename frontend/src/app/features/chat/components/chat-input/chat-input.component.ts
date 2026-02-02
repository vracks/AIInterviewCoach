import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="input-container">
      <textarea
        [(ngModel)]="messageText"
        (keydown.enter)="onEnter($event)"
        placeholder="Type your answer..."
        [disabled]="disabled"
        rows="2"
      ></textarea>
      <button (click)="send()" [disabled]="disabled || !messageText.trim()">
        Send
      </button>
    </div>
  `,
  styles: [`
    .input-container {
      display: flex;
      gap: 0.75rem;
      padding: 1rem;
      background: #0f3460;
      border-radius: 12px;
    }

    textarea {
      flex: 1;
      padding: 0.75rem;
      border: 1px solid #1a1a2e;
      border-radius: 8px;
      background: #1a1a2e;
      color: #eee;
      font-size: 0.95rem;
      resize: none;
      font-family: inherit;
    }

    textarea:focus {
      outline: none;
      border-color: #e94560;
    }

    textarea::placeholder {
      color: #666;
    }

    button {
      padding: 0.75rem 1.5rem;
      background: #e94560;
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      align-self: flex-end;
    }

    button:hover:not(:disabled) {
      background: #c73550;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `],
})
export class ChatInputComponent {
  @Input() disabled = false;
  @Output() messageSent = new EventEmitter<string>();

  messageText = '';

  onEnter(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    if (!keyEvent.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  send(): void {
    const text = this.messageText.trim();
    if (text) {
      this.messageSent.emit(text);
      this.messageText = '';
    }
  }
}
