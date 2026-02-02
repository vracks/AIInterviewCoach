import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="header-content">
        <a routerLink="/" class="logo">AI Interview Coach</a>
        <nav class="nav">
          <a routerLink="/setup" routerLinkActive="active">New Interview</a>
          <a routerLink="/history" routerLinkActive="active">History</a>
        </nav>
      </div>
    </header>
  `,
  styles: [
    `
      .header {
        background: #1a1a2e;
        color: #fff;
        padding: 0 1.5rem;
        height: 60px;
        display: flex;
        align-items: center;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }

      .header-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
      }

      .logo {
        font-size: 1.25rem;
        font-weight: 700;
        color: #e94560;
        text-decoration: none;
      }

      .nav {
        display: flex;
        gap: 1.5rem;
      }

      .nav a {
        color: #ccc;
        text-decoration: none;
        font-size: 0.9rem;
        transition: color 0.2s;
      }

      .nav a:hover,
      .nav a.active {
        color: #e94560;
      }
    `,
  ],
})
export class HeaderComponent {}
