import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Customer, CreateCustomerRequest } from '../../models/customer.model';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="py-8 px-2">
      <!-- Header -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 class="text-3xl font-bold text-white">Customers</h1>
          <p class="text-indigo-300 mt-1">Manage your customer directory</p>
        </div>
        <button (click)="showForm = !showForm; resetForm()" class="btn-primary">
          <span *ngIf="!showForm">+ Add Customer</span>
          <span *ngIf="showForm">Cancel</span>
        </button>
      </div>

      <!-- Add/Edit Form -->
      <div *ngIf="showForm" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
        <div class="flex items-center gap-3 mb-6">
          <div class="bg-blue-100 rounded-xl p-2.5">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          </div>
          <h2 class="text-xl font-bold text-gray-800">{{editingId ? 'Edit' : 'New'}} Customer</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Customer Name *</label>
            <input [(ngModel)]="form.name" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Enter customer name">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Address *</label>
            <input [(ngModel)]="form.address" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Enter full address">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Phone</label>
            <input [(ngModel)]="form.phone" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Phone number">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Email</label>
            <input [(ngModel)]="form.email" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="email&#64;example.com">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">GSTIN</label>
            <input [(ngModel)]="form.gstin" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" maxlength="15" placeholder="15-digit GSTIN">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">GST State</label>
            <input [(ngModel)]="form.gstState" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="e.g. Haryana, Delhi">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">State Code</label>
            <input [(ngModel)]="form.stateCode" type="number" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="e.g. 6, 7">
          </div>
        </div>
        <div class="mt-6 flex gap-3 pt-4 border-t border-gray-100">
          <button (click)="save()" class="btn-success">Save Customer</button>
          <button (click)="showForm = false" class="btn-secondary">Cancel</button>
        </div>
      </div>

      <!-- Customer Table -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="bg-indigo-100 rounded-lg p-2">
              <svg class="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
            </div>
            <h2 class="text-lg font-semibold text-gray-800">All Customers</h2>
            <span class="bg-gray-100 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-full">{{customers.length}}</span>
          </div>
        </div>
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <tr>
              <th class="px-6 py-4 text-left">Customer</th>
              <th class="px-6 py-4 text-left">Address</th>
              <th class="px-6 py-4 text-left">GSTIN</th>
              <th class="px-6 py-4 text-left">State</th>
              <th class="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let c of customers" class="hover:bg-blue-50 transition-colors duration-150">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                    {{c.name.charAt(0)}}
                  </div>
                  <div>
                    <p class="font-semibold text-gray-800">{{c.name}}</p>
                    <p class="text-xs text-gray-400" *ngIf="c.email">{{c.email}}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-gray-500 text-sm">{{c.address}}</td>
              <td class="px-6 py-4">
                <code class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-mono">{{c.gstin}}</code>
              </td>
              <td class="px-6 py-4">
                <span class="bg-purple-50 text-purple-700 text-xs font-medium px-2.5 py-1 rounded-full">{{c.gstState}} ({{c.stateCode}})</span>
              </td>
              <td class="px-6 py-4 text-center">
                <button (click)="edit(c)" class="text-blue-600 hover:text-blue-800 font-medium text-sm mr-4 transition-colors">Edit</button>
                <button (click)="delete(c.id)" class="text-red-500 hover:text-red-700 font-medium text-sm transition-colors">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty State -->
        <div *ngIf="customers.length === 0" class="py-16 text-center">
          <div class="bg-gray-100 rounded-2xl p-4 w-14 h-14 mx-auto mb-4 flex items-center justify-center">
            <svg class="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          </div>
          <p class="text-gray-500 font-medium">No customers yet</p>
          <p class="text-gray-400 text-sm mt-1">Add your first customer to get started</p>
        </div>
      </div>
    </div>
  `
})
export class CustomerListComponent implements OnInit {
  customers: Customer[] = [];
  companyId = '';
  showForm = false;
  editingId = '';
  form: CreateCustomerRequest = this.emptyForm();

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      this.companyId = p['companyId'] || '';
      if (this.companyId) this.load();
    });
  }

  load() { this.api.getCustomers(this.companyId).subscribe(c => this.customers = c); }

  emptyForm(): CreateCustomerRequest {
    return { companyId: '', name: '', address: '', phone: '', email: '', gstin: '', gstState: '', stateCode: 0 };
  }

  resetForm() { this.editingId = ''; this.form = { ...this.emptyForm(), companyId: this.companyId }; }

  edit(c: Customer) {
    this.editingId = c.id;
    this.form = { companyId: c.companyId, name: c.name, address: c.address, phone: c.phone, email: c.email, gstin: c.gstin, gstState: c.gstState, stateCode: c.stateCode };
    this.showForm = true;
  }

  save() {
    this.form.companyId = this.companyId;
    const obs = this.editingId
      ? this.api.updateCustomer(this.editingId, { name: this.form.name, address: this.form.address, phone: this.form.phone, email: this.form.email, gstin: this.form.gstin, gstState: this.form.gstState, stateCode: this.form.stateCode })
      : this.api.createCustomer(this.form);
    obs.subscribe(() => { this.showForm = false; this.load(); });
  }

  delete(id: string) {
    if (confirm('Delete this customer?'))
      this.api.deleteCustomer(id).subscribe(() => this.load());
  }
}
