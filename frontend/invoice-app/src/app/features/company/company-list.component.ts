import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Company, CreateCompanyRequest } from '../../models/company.model';

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="py-8 px-2">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-white">Companies</h1>
          <p class="text-indigo-300/70 mt-1">Manage your business profiles</p>
        </div>
        <button (click)="showForm = !showForm; resetForm()" class="btn-primary">
          {{showForm ? 'Cancel' : '+ Add Company'}}
        </button>
      </div>

      <div *ngIf="showForm" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
        <div class="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div class="bg-indigo-100 rounded-xl p-2.5">
            <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
          </div>
          <h2 class="text-xl font-bold text-gray-800">{{editingId ? 'Edit' : 'New'}} Company</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Company Name *</label>
            <input [(ngModel)]="form.name" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="S K REFRIGRATION">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Address *</label>
            <input [(ngModel)]="form.address" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Ground Floor, Gali No 12D...">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Phone</label>
            <input [(ngModel)]="form.phone" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="9953992780">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Email</label>
            <input [(ngModel)]="form.email" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="email&#64;example.com">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">GSTIN *</label>
            <input [(ngModel)]="form.gstin" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" maxlength="15" placeholder="06BVZPK5957K1ZJ">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">PAN *</label>
            <input [(ngModel)]="form.pan" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" maxlength="10" placeholder="BVZPK5957K">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">State Code *</label>
            <input [(ngModel)]="form.stateCode" type="number" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="6">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">State Name *</label>
            <input [(ngModel)]="form.stateName" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Haryana">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Invoice Prefix *</label>
            <input [(ngModel)]="form.invoicePrefix" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="SKR">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Bank Name</label>
            <input [(ngModel)]="form.bankName" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="Union Bank">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Bank Account Name</label>
            <input [(ngModel)]="form.bankAccountName" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="SK REFRIGRATION">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Bank Account No</label>
            <input [(ngModel)]="form.bankAccountNo" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="054521010000114">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Bank IFSC</label>
            <input [(ngModel)]="form.bankIFSC" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" placeholder="UBIN0905453">
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Terms & Conditions</label>
            <textarea [(ngModel)]="form.termsAndConditions" rows="3" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 placeholder-gray-400 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all"
              placeholder="1. Interest will be charged &#64; 24% per annum after 15 days.&#10;2. All disputes are subject to Haryana Jurisdiction only."></textarea>
          </div>
        </div>
        <div class="mt-6 flex gap-3 pt-4 border-t border-gray-100">
          <button (click)="save()" class="btn-success">Save Company</button>
          <button (click)="showForm = false" class="btn-secondary">Cancel</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div *ngFor="let c of companies" class="bg-white rounded-xl shadow p-5">
          <h3 class="font-bold text-lg text-gray-800">{{c.name}}</h3>
          <p class="text-sm text-gray-500 mt-1">{{c.address}}</p>
          <p class="text-sm text-gray-500">GSTIN: {{c.gstin}}</p>
          <p class="text-sm text-gray-500">PAN: {{c.pan}}</p>
          <p class="text-sm text-gray-500">State: {{c.stateName}} ({{c.stateCode}})</p>
          <div class="mt-3 flex gap-2">
            <button (click)="edit(c)" class="text-blue-600 text-sm hover:underline">Edit</button>
            <button (click)="delete(c.id)" class="text-red-600 text-sm hover:underline">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CompanyListComponent implements OnInit {
  companies: Company[] = [];
  showForm = false;
  editingId = '';
  form: CreateCompanyRequest = this.emptyForm();

  constructor(private api: ApiService) {}

  ngOnInit() { this.load(); }

  load() {
    this.api.getCompanies().subscribe(c => this.companies = c);
  }

  emptyForm(): CreateCompanyRequest {
    return { name: '', address: '', phone: '', email: '', gstin: '', pan: '', stateCode: 0, stateName: '', invoicePrefix: '', bankName: '', bankAccountName: '', bankAccountNo: '', bankIFSC: '', termsAndConditions: '' };
  }

  resetForm() { this.editingId = ''; this.form = this.emptyForm(); }

  edit(c: Company) {
    this.editingId = c.id;
    this.form = { name: c.name, address: c.address, phone: c.phone, email: c.email, gstin: c.gstin, pan: c.pan, stateCode: c.stateCode, stateName: c.stateName, invoicePrefix: c.invoicePrefix, bankName: c.bankName, bankAccountName: c.bankAccountName, bankAccountNo: c.bankAccountNo, bankIFSC: c.bankIFSC, termsAndConditions: c.termsAndConditions };
    this.showForm = true;
  }

  save() {
    const obs = this.editingId
      ? this.api.updateCompany(this.editingId, this.form)
      : this.api.createCompany(this.form);
    obs.subscribe(() => { this.showForm = false; this.load(); });
  }

  delete(id: string) {
    if (confirm('Delete this company?'))
      this.api.deleteCompany(id).subscribe(() => this.load());
  }
}
