import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Company } from '../../models/company.model';
import { Customer } from '../../models/customer.model';

@Component({
  selector: 'app-invoice-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 max-w-5xl mx-auto">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">Create Invoice</h1>

      <div class="bg-white rounded-xl shadow p-6">
        <!-- Header -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Customer *</label>
            <select [(ngModel)]="form.customerId" (ngModelChange)="onCustomerChange()" class="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Select Customer</option>
              <option *ngFor="let c of customers" [value]="c.id">{{c.name}}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Invoice Date *</label>
            <input [(ngModel)]="form.invoiceDate" type="date" class="w-full border rounded-lg px-3 py-2 text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Purchase Order Number</label>
            <input [(ngModel)]="form.purchaseOrderNumber" class="w-full border rounded-lg px-3 py-2 text-sm" placeholder="On Call">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Purchase Order Date</label>
            <input [(ngModel)]="form.purchaseOrderDate" type="date" class="w-full border rounded-lg px-3 py-2 text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Place of Supply</label>
            <input [(ngModel)]="form.placeOfSupply" class="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Gurgaon">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Delivery Date</label>
            <input [(ngModel)]="form.deliveryDate" type="date" class="w-full border rounded-lg px-3 py-2 text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">GST Rate (%)</label>
            <input [(ngModel)]="form.gstRate" type="number" (ngModelChange)="calculate()" class="w-full border rounded-lg px-3 py-2 text-sm" placeholder="18">
          </div>
        </div>

        <!-- GST Info -->
        <div *ngIf="selectedCustomer" class="mb-4 p-3 rounded-lg text-sm" [class]="isSameState ? 'bg-blue-50 text-blue-800' : 'bg-orange-50 text-orange-800'">
          <span *ngIf="isSameState">Intra-state supply: CGST ({{form.gstRate/2}}%) + SGST ({{form.gstRate/2}}%) will apply</span>
          <span *ngIf="!isSameState">Inter-state supply: IGST ({{form.gstRate}}%) will apply</span>
        </div>

        <!-- Line Items -->
        <h3 class="font-semibold text-gray-700 mb-3">Line Items</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm mb-4">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-2 py-2 text-left w-8">#</th>
                <th class="px-2 py-2 text-left">Description</th>
                <th class="px-2 py-2 text-left w-24">SAC/HSN</th>
                <th class="px-2 py-2 text-left w-20">Unit</th>
                <th class="px-2 py-2 text-right w-20">Qty</th>
                <th class="px-2 py-2 text-right w-24">Rate</th>
                <th class="px-2 py-2 text-right w-28">Amount</th>
                <th class="px-2 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of items; let i = index" class="border-t">
                <td class="px-2 py-2">{{i + 1}}</td>
                <td class="px-2 py-2"><input [(ngModel)]="item.description" class="w-full border rounded px-2 py-1 text-sm"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.sachsn" class="w-full border rounded px-2 py-1 text-sm"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.unit" class="w-full border rounded px-2 py-1 text-sm" value="NOS"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.qty" type="number" (ngModelChange)="calculate()" class="w-full border rounded px-2 py-1 text-sm text-right"></td>
                <td class="px-2 py-2"><input [(ngModel)]="item.rate" type="number" (ngModelChange)="calculate()" class="w-full border rounded px-2 py-1 text-sm text-right"></td>
                <td class="px-2 py-2 text-right font-medium">{{item.qty * item.rate | number:'1.2-2'}}</td>
                <td class="px-2 py-2"><button (click)="removeItem(i)" class="text-red-500 hover:text-red-700 text-lg">&times;</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <button (click)="addItem()" class="text-blue-600 text-sm hover:underline mb-6">+ Add Line Item</button>

        <!-- Totals -->
        <div class="flex justify-end">
          <div class="w-72">
            <div class="flex justify-between py-1 text-sm"><span>Sub Total:</span><span class="font-medium">{{subTotal | number:'1.2-2'}}</span></div>
            <div *ngIf="isSameState" class="flex justify-between py-1 text-sm"><span>CGST {{'@'}} {{form.gstRate/2}}%:</span><span>{{cgstAmount | number:'1.2-2'}}</span></div>
            <div *ngIf="isSameState" class="flex justify-between py-1 text-sm"><span>SGST {{'@'}} {{form.gstRate/2}}%:</span><span>{{sgstAmount | number:'1.2-2'}}</span></div>
            <div *ngIf="!isSameState" class="flex justify-between py-1 text-sm"><span>IGST {{'@'}} {{form.gstRate}}%:</span><span>{{igstAmount | number:'1.2-2'}}</span></div>
            <div class="flex justify-between py-2 text-base font-bold border-t mt-2"><span>Grand Total:</span><span>{{grandTotal | number:'1.2-2'}}</span></div>
          </div>
        </div>

        <!-- Notes -->
        <div class="mt-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea [(ngModel)]="form.notes" rows="2" class="w-full border rounded-lg px-3 py-2 text-sm"></textarea>
        </div>

        <!-- Actions -->
        <div class="mt-6 flex gap-3">
          <button (click)="submit()" [disabled]="saving" class="bg-green-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50">
            {{saving ? 'Saving...' : 'Create Invoice'}}
          </button>
          <button (click)="router.navigate(['/'])" class="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm hover:bg-gray-400">Cancel</button>
        </div>
      </div>
    </div>
  `
})
export class InvoiceCreateComponent implements OnInit {
  company: Company | null = null;
  customers: Customer[] = [];
  selectedCustomer: Customer | null = null;
  companyId = '';
  saving = false;

  form = {
    customerId: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    purchaseOrderNumber: '',
    purchaseOrderDate: '',
    placeOfSupply: '',
    deliveryDate: '',
    gstRate: 18,
    notes: ''
  };

  items: { description: string; sachsn: string; unit: string; qty: number; rate: number }[] = [
    { description: '', sachsn: '', unit: 'NOS', qty: 1, rate: 0 }
  ];

  subTotal = 0;
  cgstAmount = 0;
  sgstAmount = 0;
  igstAmount = 0;
  grandTotal = 0;
  isSameState = true;

  constructor(public router: Router, private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      this.companyId = p['companyId'] || '';
      if (this.companyId) {
        this.api.getCompany(this.companyId).subscribe(c => this.company = c);
        this.api.getCustomers(this.companyId).subscribe(c => this.customers = c);
      }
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
    this.api.createInvoice({
      companyId: this.companyId,
      customerId: this.form.customerId,
      invoiceDate: this.form.invoiceDate,
      purchaseOrderNumber: this.form.purchaseOrderNumber,
      purchaseOrderDate: this.form.purchaseOrderDate || null,
      placeOfSupply: this.form.placeOfSupply,
      deliveryDate: this.form.deliveryDate,
      gstRate: this.form.gstRate,
      notes: this.form.notes,
      items: this.items
    }).subscribe({
      next: (inv) => { this.saving = false; this.router.navigate(['/invoices', inv.id]); },
      error: () => { this.saving = false; alert('Error creating invoice'); }
    });
  }
}
