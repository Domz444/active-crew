import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'feed', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./login/login').then(m => m.Login) },
  { path: 'register', loadComponent: () => import('./register/register').then(m => m.Register) },
  { path: 'feed', loadComponent: () => import('./activity-feed/activity-feed').then(m => m.ActivityFeed) },
  {
    path: 'activities/new',
    loadComponent: () => import('./activity-create/activity-create').then(m => m.ActivityCreate),
    canActivate: [authGuard],
  },
  {
    path: 'activities/:id',
    loadComponent: () => import('./activity-detail/activity-detail').then(m => m.ActivityDetail),
  },
  { path: '**', redirectTo: 'feed' },
];
