import { Routes } from '@angular/router';
import { SignIn } from './components/sign-in/sign-in';
import { Login } from './components/login/login';
import { AuthGuard } from './guards/auth.guard';




export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full'},
  { path: 'login', component: Login},
  { path: 'signin', component: SignIn},


  {
    path: '',
    loadComponent: () => import('./components/layout/layout'),
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./buisness/dashboard/dashboard')
      },
      {
        path: 'producto',
        loadComponent: () => import('./buisness/producto/producto')
      },
      {
        path: 'persona',
        loadComponent: () => import('./buisness/persona/persona')
      },
      {
        path: 'pet',
        loadComponent: () => import('./buisness/pet/pet')
      }
    ]
  },
  { path: '**', redirectTo: 'login'},
];
