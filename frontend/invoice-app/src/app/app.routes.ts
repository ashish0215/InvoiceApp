import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: '', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'companies', loadComponent: () => import('./features/company/company-list.component').then(m => m.CompanyListComponent), canActivate: [authGuard] },
  { path: 'customers', loadComponent: () => import('./features/customer/customer-list.component').then(m => m.CustomerListComponent), canActivate: [authGuard] },
  { path: 'invoices/create', loadComponent: () => import('./features/invoice/invoice-create.component').then(m => m.InvoiceCreateComponent), canActivate: [authGuard] },
  { path: 'invoices/edit/:id', loadComponent: () => import('./features/invoice/invoice-edit.component').then(m => m.InvoiceEditComponent), canActivate: [authGuard] },
  { path: 'invoices/:id', loadComponent: () => import('./features/invoice/invoice-view.component').then(m => m.InvoiceViewComponent), canActivate: [authGuard] },
  { path: 'chat', loadComponent: () => import('./features/agent/agent-chat.component').then(m => m.AgentChatComponent), canActivate: [authGuard] },
  { path: 'admins', loadComponent: () => import('./features/admin/admin-list.component').then(m => m.AdminListComponent), canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
