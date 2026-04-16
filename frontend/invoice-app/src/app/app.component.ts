import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, RouterLinkActive],
  template: `
    <div class="min-h-screen">
      <!-- Navbar (hidden on login) -->
      <nav *ngIf="auth.isLoggedIn()" class="glass sticky top-0 z-50" style="border-top: none; border-left: none; border-right: none;">
        <div class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <a routerLink="/" class="flex items-center gap-3 group">
            <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-2.5 shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-all duration-300">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span class="text-lg font-bold text-white tracking-tight">GST Invoice Generator</span>
          </a>
          <div class="flex items-center gap-1">
            <a routerLink="/" routerLinkActive="bg-white/10 text-white" [routerLinkActiveOptions]="{exact: true}"
               class="text-white/60 hover:text-white hover:bg-white/5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300">
              Dashboard
            </a>
            <a routerLink="/companies" routerLinkActive="bg-white/10 text-white"
               class="text-white/60 hover:text-white hover:bg-white/5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300">
              Companies
            </a>
            <a routerLink="/chat" routerLinkActive="bg-white/10 text-white"
               class="text-white/60 hover:text-white hover:bg-white/5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-1.5">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              AI Assistant
            </a>
            <a *ngIf="auth.isSuperAdmin()" routerLink="/admins" routerLinkActive="bg-white/10 text-white"
               class="text-white/60 hover:text-white hover:bg-white/5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300">
              Admins
            </a>
            <div class="ml-4 pl-4 border-l border-white/10 flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                {{getUserInitial()}}
              </div>
              <span class="text-white/80 text-sm font-medium">{{getUserName()}}</span>
              <button (click)="logout()" class="text-white/40 hover:text-white text-sm transition-colors">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Content -->
      <div [class]="auth.isLoggedIn() ? 'max-w-7xl mx-auto px-4' : ''">
        <router-outlet></router-outlet>
      </div>
    </div>
  `
})
export class AppComponent {
  constructor(public auth: AuthService, private router: Router) {}

  getUserInitial(): string {
    const user = localStorage.getItem('user');
    if (!user) return '?';
    return JSON.parse(user).name?.charAt(0)?.toUpperCase() || '?';
  }

  getUserName(): string {
    const user = localStorage.getItem('user');
    if (!user) return '';
    return JSON.parse(user).name || '';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
