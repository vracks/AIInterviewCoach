import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'setup',
    loadComponent: () =>
      import(
        './features/interview-setup/pages/setup-page/setup-page.component'
      ).then((m) => m.SetupPageComponent),
  },
  {
    path: 'chat',
    loadComponent: () =>
      import('./features/chat/pages/chat-page/chat-page.component').then(
        (m) => m.ChatPageComponent
      ),
  },
  {
    path: 'summary/:sessionId',
    loadComponent: () =>
      import(
        './features/summary/pages/summary-page/summary-page.component'
      ).then((m) => m.SummaryPageComponent),
  },
  {
    path: 'history',
    loadComponent: () =>
      import(
        './features/history/pages/history-page/history-page.component'
      ).then((m) => m.HistoryPageComponent),
  },
  { path: '', redirectTo: 'setup', pathMatch: 'full' },
  { path: '**', redirectTo: 'setup' },
];
