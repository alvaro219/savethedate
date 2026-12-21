import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'A & C · Save the Date · 14.10.2028' },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin').then(m => m.Admin),
    title: 'Respuestas · Save the Date',
  },
  { path: '**', redirectTo: '' },
];
