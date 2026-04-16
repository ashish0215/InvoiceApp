import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Company } from '../../models/company.model';
import { Customer } from '../../models/customer.model';
import { Invoice } from '../../models/invoice.model';

@Component({
  selector: 'app-invoice-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="py-8 px-2 max-w-5xl mx-auto" *ngIf="loaded">
      <h1 class="text-3xl font-bold text-white mb-6">Edit Invoice <span class="text-indigo-300">{{invoiceNo}}</span></h1>

      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <!-- Header -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Customer *</label>
            <select [(ngModel)]="form.customerId" (ngModelChange)="onCustomerChange()"
                    class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
              <option value="">Select Customer</option>
              <option *ngFor="let c of customers" [value]="c.id">{{c.name}}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Invoice Date *</label>
            <input [(ngModel)]="form.invoiceDate" type="date" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Purchase Order Number</label>
            <input [(ngModel)]="form.purchaseOrderNumber" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Purchase Order Date</label>
            <input [(ngModel)]="form.purchaseOrderDate" type="date" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Place of Supply</label>
            <input [(ngModel)]="form.placeOfSupply" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Delivery Date</label>
            <input [(ngModel)]="form.deliveryDate" type="date" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">GST Rate (%)</label>
            <input [(ngModel)]="form.gstRate" type="number" (ngModelChange)="calculate()" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1.5">Status</label>
            <select [(ngModel)]="form.status" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all">
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>

        <!-- GST Info -->
        <div *ngIf="selectedCustomer" class="mb-4 p-3 rounded-xl text-sm" [class]="isSameState ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-orange-50 text-orange-800 border border-orange-200'">
          <span *ngIf="isSameState">Intra-state supply: CGST ({{form.gstRate/2}}%) + SGST ({{form.gstRate/2}}%) will apply</span>
          <span *ngIf="!isSameState">Inter-state supply: IGST ({{form.gstRate}}%) will apply</span>
        </div>

        <!-- Line Items -->
        <h3 class="font-bold text-gray-700 mb-3 mt-4">Line Items</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm mb-4">
            <thead>
              <tr class="bg-gray-50 border-b border-gray-200">
                <th class="px-2 py-2 text-left text-xs font-semibold text-gray-500 w-8">#</th>
                <th class="px-2 py-2 text-left text-xs font-semibold text-gray-500">Description</th>
                <th class="px-2 py-2 text-left text-xs font-semibold text-gray-500 w-24">SAC/HSN</th>
                <th class="px-2 py-2 text-left text-xs font-semibold text-gray-500 w-20">Unit</th>
                <th class="px-2 py-2 text-right text-xs font-semibold text-gray-500 w-20">Qty</th>
                <th class="px-2 py-2 text-right text-xs font-semibold text-gray-500 w-24">Rate</th>
                <th class="px-2 py-2 text-right text-xs font-semibold text-gray-500 w-28">Amount</th>
                <th class="px-2 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of items; let i = index" class="border-b border-gray-100">
                <td class="px-2 py-2 text-gray-500">{{i + 1}}</td>
                <td class="px-2 py-2"><input [(ngModel)]="item.description" class="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.sachsn" class="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.unit" class="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.qty" type="number" (ngModelChange)="calculate()" class="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-right bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.rate" type="number" (ngModelChange)="calculate()" class="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-right bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none"></td>
                <td class="px-2 py-2 text-right font-bold text-gray-800">{{item.qty * item.rate | number:'1.2-2'}}</td>
                <td class="px-2 py-2"><button (click)="removeItem(i)" class="text-red-400 hover:text-red-600 text-lg transition-colors">&times;</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <button (click)="addItem()" class="text-indigo-600 text-sm font-semibold hover:underline mb-6">+ Add Line Item</button>

        <!-- Totals -->
        <div class="flex justify-end">
          <div class="w-72 border border-gray-200 rounded-xl overflow-hidden">
            <div class="flex justify-between px-4 py-2 text-sm border-b border-gray-100"><span class="text-gray-500">Sub Total:</span><span class="font-bold">{{subTotal | number:'1.2-2'}}</span></div>
            <div *ngIf="isSameState" class="flex justify-between px-4 py-2 text-sm border-b border-gray-100"><span class="text-gray-500">CGST {{'@'}} {{form.gstRate/2}}%:</span><span class="font-semibold">{{cgstAmount | number:'1.2-2'}}</span></div>
            <div *ngIf="isSameState" class="flex justify-between px-4 py-2 text-sm border-b border-gray-100"><span class="text-gray-500">SGST {{'@'}} {{form.gstRate/2}}%:</span><span class="font-semibold">{{sgstAmount | number:'1.2-2'}}</span></div>
            <div *ngIf="!isSameState" class="flex justify-between px-4 py-2 text-sm border-b border-gray-100"><span class="text-gray-500">IGST {{'@'}} {{form.gstRate}}%:</span><span class="font-semibold">{{igstAmount | number:'1.2-2'}}</span></div>
            <div class="flex justify-between px-4 py-3 bg-[#1e3a5f] text-white"><span class="font-semibold">Grand Total:</span><span class="font-bold text-base">{{grandTotal | number:'1.2-2'}}</span></div>
          </div>
        </div>

        <!-- Notes -->
        <div class="mt-6">
          <label class="block text-sm font-semibold text-gray-600 mb-1.5">Notes</label>
          <textarea [(ngModel)]="form.notes" rows="2" class="w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 border border-gray-300 bg-gray-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all"></textarea>
        </div>

        <!-- Actions -->
        <div class="mt-6 flex gap-3 pt-4 border-t border-gray-100">
          <button (click)="submit()" [disabled]="saving" class="btn-success">
            {{saving ? 'Saving...' : 'Update Invoice'}}
          </button>
          <button (click)="router.navigate(['/invoices', invoiceId])" class="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  `
})
export class InvoiceEditComponent implements OnInit {
  invoiceId = '';
  invoiceNo = '';
  company: Company | null = null;
  customers: Customer[] = [];
  selectedCustomer: Customer | null = null;
  companyId = '';
  saving = false;
  loaded = false;

  form = {
    customerId: '',
    invoiceDate: '',
    purchaseOrderNumber: '',
    purchaseOrderDate: '',
    placeOfSupply: '',
    deliveryDate: '',
    gstRate: 18,
    notes: '',
    status: 'Draft'
  };

  items: { description: string; sachsn: string; unit: string; qty: number; rate: number }[] = [];

  subTotal = 0;
  cgstAmount = 0;
  sgstAmount = 0;
  igstAmount = 0;
  grandTotal = 0;
  isSameState = true;

  constructor(public router: Router, private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    this.invoiceId = this.route.snapshot.paramMap.get('id')!;
    this.api.getInvoice(this.invoiceId).subscribe(inv => {
      this.invoiceNo = inv.invoiceNo;
      this.companyId = inv.companyId;
      this.form = {
        customerId: inv.customerId,
        invoiceDate: inv.invoiceDate.split('T')[0],
        purchaseOrderNumber: inv.purchaseOrderNumber,
        purchaseOrderDate: inv.purchaseOrderDate ? inv.purchaseOrderDate.split('T')[0] : '',
        placeOfSupply: inv.placeOfSupply,
        deliveryDate: inv.deliveryDate,
        gstRate: inv.gstRate,
        notes: inv.notes,
        status: inv.status
      };
      this.items = inv.items.map(i => ({
        description: i.description, sachsn: i.sachsn, unit: i.unit, qty: i.qty, rate: i.rate
      }));

      this.api.getCompany(inv.companyId).subscribe(c => {
        this.company = c;
        this.api.getCustomers(inv.companyId).subscribe(custs => {
          this.customers = custs;
          this.onCustomerChange();
          this.loaded = true;
        });
      });
    });
  }

  onCustomerChange() {
    this.selectedCustomer = this.customers.find(c => c.id === this.form.customerId) || null;
    this.isSameState = this.company && this.selectedCustomer ? this.company.stateCode === this.selectedCustomer.stateCode : true;
    this.calculate();
  }

  addItem() { this.items.push({ description: '', sachsn: '', unit: 'NOS', qty: 1, rate: 0 }); }
  removeItem(i: number) { if (this.items.length > 1) { this.items.splice(i, 1); this.calculate(); } }

  calculate() {
    this.subTotal = this.items.reduce((sum, item) => sum + (item.qty * item.rate), 0);
    if (this.isSameState) {
      this.cgstAmount = Math.round(this.subTotal * (this.form.gstRate / 2) / 100 * 100) / 100;
      this.sgstAmount = this.cgstAmount;
      this.igstAmount = 0;
    } else {
      this.cgstAmount = 0;
      this.sgstAmount = 0;
      this.igstAmount = Math.round(this.subTotal * this.form.gstRate / 100 * 100) / 100;
    }
    this.grandTotal = this.subTotal + this.cgstAmount + this.sgstAmount + this.igstAmount;
  }

  submit() {
    this.saving = true;
    this.api.updateInvoice(this.invoiceId, {
      customerId: this.form.customerId,
      invoiceDate: this.form.invoiceDate,
      purchaseOrderNumber: this.form.purchaseOrderNumber,
      purchaseOrderDate: this.form.purchaseOrderDate || null,
      placeOfSupply: this.form.placeOfSupply,
      deliveryDate: this.form.deliveryDate,
      gstRate: this.form.gstRate,
      notes: this.form.notes,
      status: this.form.status,
      items: this.items
    }).subscribe({
      next: () => { this.saving = false; this.router.navigate(['/invoices', this.invoiceId]); },
      error: () => { this.saving = false; alert('Error updating invoice'); }
    });
  }
}
