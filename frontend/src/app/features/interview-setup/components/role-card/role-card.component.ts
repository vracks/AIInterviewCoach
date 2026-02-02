import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RoleOption } from '../../../../models/interview.model';

@Component({
  selector: 'app-role-card',
  standalone: true,
  template: `
    <div class="role-card" [class.selected]="selected" (click)="select.emit(role)">
      <div class="icon">{{ role.icon }}</div>
      <h3>{{ role.label }}</h3>
      <p>{{ role.description }}</p>
    </div>
  `,
  styles: [`
    .role-card {
      background: #16213e;
      border: 2px solid transparent;
      border-radius: 12px;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.2s;
      text-align: center;
    }

    .role-card:hover {
      border-color: #e94560;
      transform: translateY(-2px);
    }

    .role-card.selected {
      border-color: #e94560;
      background: #1a1a2e;
    }

    .icon {
      font-size: 2.5rem;
      margin-bottom: 0.75rem;
    }

    h3 {
      font-size: 1.1rem;
      margin-bottom: 0.5rem;
      color: #fff;
    }

    p {
      font-size: 0.85rem;
      color: #999;
      line-height: 1.4;
    }
  `],
})
export class RoleCardComponent {
  @Input({ required: true }) role!: RoleOption;
  @Input() selected = false;
  @Output() select = new EventEmitter<RoleOption>();
}
