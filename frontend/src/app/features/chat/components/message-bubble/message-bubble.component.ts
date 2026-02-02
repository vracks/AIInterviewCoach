import { Component, Input } from '@angular/core';
import { ChatMessage } from '../../../../models/chat.model';
import { MarkdownPipe } from '../../../../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-message-bubble',
  standalone: true,
  imports: [MarkdownPipe],
  template: `
    <div class="bubble" [class.user]="message.role === 'user'" [class.assistant]="message.role === 'assistant'">
      <div class="role-label">{{ message.role === 'user' ? 'You' : 'Interviewer' }}</div>
      @if (message.role === 'assistant') {
        <div class="content markdown" [innerHTML]="message.content | markdown"></div>
      } @else {
        <div class="content">{{ message.content }}</div>
      }
    </div>
  `,
  styles: [`
    .bubble {
      max-width: 80%;
      padding: 0.75rem 1rem;
      border-radius: 12px;
      margin-bottom: 0.75rem;
      line-height: 1.5;
    }

    .user {
      background: #e94560;
      color: #fff;
      margin-left: auto;
      border-bottom-right-radius: 4px;
      white-space: pre-wrap;
    }

    .assistant {
      background: #16213e;
      color: #eee;
      margin-right: auto;
      border-bottom-left-radius: 4px;
    }

    .role-label {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.25rem;
      opacity: 0.7;
    }

    .content {
      font-size: 0.95rem;
    }

    :host ::ng-deep .markdown {
      p { margin: 0.5em 0; }
      code {
        background: #0a0a23;
        padding: 0.15em 0.4em;
        border-radius: 4px;
        font-size: 0.9em;
      }
      pre {
        background: #0a0a23;
        padding: 0.75rem;
        border-radius: 8px;
        overflow-x: auto;
        margin: 0.5em 0;
      }
      pre code {
        background: none;
        padding: 0;
      }
      ul, ol {
        padding-left: 1.5em;
        margin: 0.5em 0;
      }
      strong { color: #fff; }
      h1, h2, h3, h4 {
        margin: 0.75em 0 0.25em;
        color: #fff;
      }
    }
  `],
})
export class MessageBubbleComponent {
  @Input({ required: true }) message!: ChatMessage;
}
