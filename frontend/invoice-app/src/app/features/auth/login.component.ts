import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center px-4">
      <div class="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center shadow-lg">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-gray-900">GST Invoice Generator</h1>
          <p class="text-gray-500 mt-1">Sign in to your account</p>
        </div>

        <!-- Error -->
        <div *ngIf="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
          {{error}}
        </div>

        <!-- Form -->
        <div class="space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Email</label>
            <input [(ngModel)]="email" type="email"
                   class="w-full rounded-xl px-4 py-3 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all"
                   placeholder="admin&#64;invoiceapp.com" (keyup.enter)="login()">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Password</label>
            <input [(ngModel)]="password" type="password"
                   class="w-full rounded-xl px-4 py-3 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all"
                   placeholder="Enter your password" (keyup.enter)="login()">
          </div>
          <button (click)="login()" [disabled]="loading"
                  class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm hover:from-indigo-700 hover:to-purple-700 shadow-lg transition-all disabled:opacity-50">
            {{loading ? 'Signing in...' : 'Sign In'}}
          </button>
        </div>

        <p class="text-center text-xs text-gray-400 mt-8">Contact your administrator for account access</p>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isLoggedIn()) router.navigate(['/']);
  }

  login() {
    this.error = '';
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/']); },
      error: () => { this.loading = false; this.error = 'Invalid email or password'; }
    });
  }
}
