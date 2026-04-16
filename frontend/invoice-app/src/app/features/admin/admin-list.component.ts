import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="py-8 px-2">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-white">Manage Admins</h1>
          <p class="text-indigo-300 mt-1">Create and manage admin accounts</p>
        </div>
        <button (click)="showForm = !showForm" class="btn-primary">
          {{showForm ? 'Cancel' : '+ Add Admin'}}
        </button>
      </div>

      <!-- Add Form -->
      <div *ngIf="showForm" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
        <h2 class="text-xl font-bold text-gray-800 mb-6">New Admin</h2>
        <div *ngIf="formError" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{{formError}}</div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">First Name *</label>
            <input [(ngModel)]="form.firstName" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="First name">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Last Name *</label>
            <input [(ngModel)]="form.lastName" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Last name">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Email *</label>
            <input [(ngModel)]="form.email" type="email" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="vendor&#64;email.com">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Phone</label>
            <input [(ngModel)]="form.phone" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Phone number">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Password *</label>
            <input [(ngModel)]="form.password" type="password" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Min 6 characters">
          </div>
        </div>
        <div class="mt-6 flex gap-3">
          <button (click)="create()" class="btn-success">Create Admin</button>
        </div>
      </div>

      <!-- Admin List -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <tr>
              <th class="px-6 py-4 text-left">Admin</th>
              <th class="px-6 py-4 text-left">Email</th>
              <th class="px-6 py-4 text-left">Phone</th>
              <th class="px-6 py-4 text-center">Role</th>
              <th class="px-6 py-4 text-center">Status</th>
              <th class="px-6 py-4 text-center">Created</th>
              <th class="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let a of admins" class="hover:bg-blue-50 transition-colors">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
                       [style.background]="a.role === 'SuperAdmin' ? 'linear-gradient(135deg, #f59e0b, #f97316)' : 'linear-gradient(135deg, #3b82f6, #4f46e5)'">
                    {{a.firstName?.charAt(0)}}
                  </div>
                  <div>
                    <p class="font-semibold text-gray-800">{{a.firstName}} {{a.lastName}}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-gray-600">{{a.email}}</td>
              <td class="px-6 py-4 text-gray-600">{{a.phone}}</td>
              <td class="px-6 py-4 text-center">
                <span *ngIf="a.role === 'SuperAdmin'" class="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">SuperAdmin</span>
                <span *ngIf="a.role !== 'SuperAdmin'" class="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">Admin</span>
              </td>
              <td class="px-6 py-4 text-center">
                <span *ngIf="a.isActive" class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Active</span>
                <span *ngIf="!a.isActive" class="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">Disabled</span>
              </td>
              <td class="px-6 py-4 text-center text-gray-500">{{a.createdAt | date:'d MMM yyyy'}}</td>
              <td class="px-6 py-4 text-center">
                <button *ngIf="a.role !== 'SuperAdmin'" (click)="toggle(a.id)"
                        class="font-medium text-sm transition-colors"
                        [style.color]="a.isActive ? '#ef4444' : '#10b981'">
                  {{a.isActive ? 'Disable' : 'Enable'}}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminListComponent implements OnInit {
  admins: any[] = [];
  showForm = false;
  formError = '';
  form = { firstName: '', lastName: '', email: '', phone: '', password: '' };

  constructor(private auth: AuthService) {}

  ngOnInit() { this.load(); }

  load() { this.auth.getAdmins().subscribe(a => this.admins = a); }

  create() {
    this.formError = '';
    this.auth.createAdmin(this.form).subscribe({
      next: () => { this.showForm = false; this.form = { firstName: '', lastName: '', email: '', phone: '', password: '' }; this.load(); },
      error: (err) => { this.formError = err.error?.error || 'Error creating admin'; }
    });
  }

  toggle(id: string) {
    this.auth.toggleAdmin(id).subscribe(() => this.load());
  }
}
