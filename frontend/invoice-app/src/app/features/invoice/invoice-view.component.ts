import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Invoice } from '../../models/invoice.model';

@Component({
  selector: 'app-invoice-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="py-8 px-2 max-w-4xl mx-auto" *ngIf="invoice">
      <div class="flex justify-between items-center mb-6">
        <a routerLink="/" class="text-indigo-300 hover:text-white text-sm transition-colors">&larr; Back to Dashboard</a>
        <div class="flex gap-3">
          <a [routerLink]="['/invoices/edit', invoice.id]" class="btn-primary flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
            Edit Invoice
          </a>
          <button (click)="downloadPdf()" class="btn-success flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            Download PDF
          </button>
        </div>
      </div>

      <!-- Invoice Preview - matches PDF layout -->
      <div class="bg-white rounded-2xl shadow-2xl overflow-hidden">

        <!-- Navy Header Bar -->
        <div class="bg-[#1e3a5f] px-8 py-5 flex justify-between items-center">
          <div>
            <h1 class="text-white text-2xl font-bold tracking-tight">TAX INVOICE</h1>
            <p class="text-blue-300 text-xs italic mt-0.5">Original Copy</p>
          </div>
          <div class="text-right">
            <p class="text-white text-xl font-bold">{{invoice.invoiceNo}}</p>
            <p class="text-blue-300 text-xs">Date: {{invoice.invoiceDate | date:'dd MMM yyyy'}}</p>
          </div>
        </div>

        <div class="p-8">
          <!-- Company + Metadata Row -->
          <div class="flex gap-8 mb-6">
            <!-- Company Info -->
            <div class="flex-1">
              <h2 class="text-xl font-bold text-[#1e3a5f]">{{invoice.company.name}}</h2>
              <p class="text-gray-500 text-sm mt-1">{{invoice.company.address}}</p>
              <p class="text-gray-500 text-sm">Phone: {{invoice.company.phone}}</p>
              <p class="text-gray-500 text-sm">Email: {{invoice.company.email}}</p>
              <!-- GST Badges -->
              <div class="flex gap-3 mt-3">
                <div class="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  <p class="text-[10px] text-gray-400 uppercase">GSTIN</p>
                  <p class="text-sm font-bold text-[#1e3a5f]">{{invoice.company.gstin}}</p>
                </div>
                <div class="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  <p class="text-[10px] text-gray-400 uppercase">PAN</p>
                  <p class="text-sm font-bold text-[#1e3a5f]">{{invoice.company.pan}}</p>
                </div>
                <div class="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  <p class="text-[10px] text-gray-400 uppercase">State</p>
                  <p class="text-sm font-bold text-[#1e3a5f]">{{invoice.company.stateName}} ({{invoice.company.stateCode}})</p>
                </div>
              </div>
            </div>

            <!-- Invoice Metadata Table -->
            <div class="w-72 border border-gray-200 rounded-lg overflow-hidden text-xs">
              <div class="flex border-b border-gray-100">
                <div class="w-1/2 px-3 py-2 bg-gray-50 text-gray-500 font-semibold">INVOICE NO</div>
                <div class="w-1/2 px-3 py-2 font-bold text-[#1e3a5f] bg-blue-50">{{invoice.invoiceNo}}</div>
              </div>
              <div class="flex border-b border-gray-100">
                <div class="w-1/2 px-3 py-2 bg-gray-50 text-gray-500 font-semibold">INVOICE DATE</div>
                <div class="w-1/2 px-3 py-2 font-bold text-[#1e3a5f]">{{invoice.invoiceDate | date:'dd/MM/yyyy'}}</div>
              </div>
              <div class="flex border-b border-gray-100">
                <div class="w-1/2 px-3 py-2 bg-gray-50 text-gray-500 font-semibold">PO NUMBER</div>
                <div class="w-1/2 px-3 py-2 font-bold text-[#1e3a5f]">{{invoice.purchaseOrderNumber}}</div>
              </div>
              <div class="flex border-b border-gray-100">
                <div class="w-1/2 px-3 py-2 bg-gray-50 text-gray-500 font-semibold">PO DATE</div>
                <div class="w-1/2 px-3 py-2 font-bold text-[#1e3a5f]">{{invoice.purchaseOrderDate ? (invoice.purchaseOrderDate | date:'dd/MM/yyyy') : '-'}}</div>
              </div>
              <div class="flex border-b border-gray-100">
                <div class="w-1/2 px-3 py-2 bg-gray-50 text-gray-500 font-semibold">PLACE OF SUPPLY</div>
                <div class="w-1/2 px-3 py-2 font-bold text-[#1e3a5f]">{{invoice.placeOfSupply}}</div>
              </div>
              <div class="flex">
                <div class="w-1/2 px-3 py-2 bg-gray-50 text-gray-500 font-semibold">DELIVERY DATE</div>
                <div class="w-1/2 px-3 py-2 font-bold text-[#1e3a5f]">{{invoice.deliveryDate || '-'}}</div>
              </div>
            </div>
          </div>

          <!-- Customer Section -->
          <div class="bg-[#f0f4f8] border border-gray-200 rounded-xl p-5 mb-6">
            <p class="text-[10px] text-gray-400 font-semibold uppercase mb-1">BILL TO</p>
            <h3 class="text-lg font-bold text-[#1e3a5f]">{{invoice.customer.name}}</h3>
            <p class="text-sm text-gray-500 mt-0.5">{{invoice.customer.address}}</p>
            <div class="flex gap-3 mt-3">
              <div class="bg-white border border-gray-200 rounded-lg px-3 py-2">
                <p class="text-[10px] text-gray-400 uppercase">GSTIN</p>
                <p class="text-sm font-bold text-[#1e3a5f]">{{invoice.customer.gstin}}</p>
              </div>
              <div class="bg-white border border-gray-200 rounded-lg px-3 py-2">
                <p class="text-[10px] text-gray-400 uppercase">GST State</p>
                <p class="text-sm font-bold text-[#1e3a5f]">{{invoice.customer.gstState}} ({{invoice.customer.stateCode}})</p>
              </div>
            </div>
          </div>

          <!-- Items Table -->
          <table class="w-full text-sm mb-6">
            <thead>
              <tr class="bg-[#1e3a5f] text-white">
                <th class="px-4 py-3 text-center text-xs font-semibold rounded-tl-lg">SNo</th>
                <th class="px-4 py-3 text-left text-xs font-semibold">Description</th>
                <th class="px-4 py-3 text-center text-xs font-semibold">SAC/HSN</th>
                <th class="px-4 py-3 text-center text-xs font-semibold">Unit</th>
                <th class="px-4 py-3 text-center text-xs font-semibold">Qty</th>
                <th class="px-4 py-3 text-right text-xs font-semibold">Rate</th>
                <th class="px-4 py-3 text-right text-xs font-semibold rounded-tr-lg">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of invoice.items; let odd = odd" [class.bg-gray-50]="odd" class="border-b border-gray-100">
                <td class="px-4 py-3 text-center text-gray-600">{{item.sNo}}</td>
                <td class="px-4 py-3 text-gray-800">{{item.description}}</td>
                <td class="px-4 py-3 text-center text-gray-600">{{item.sachsn}}</td>
                <td class="px-4 py-3 text-center text-gray-600">{{item.unit}}</td>
                <td class="px-4 py-3 text-center text-gray-600">{{item.qty}}</td>
                <td class="px-4 py-3 text-right text-gray-700">{{item.rate | number:'1.2-2'}}</td>
                <td class="px-4 py-3 text-right font-bold text-gray-900">{{item.amount | number:'1.2-2'}}</td>
              </tr>
            </tbody>
          </table>

          <!-- Totals Section -->
          <div class="flex gap-8">
            <!-- Left: Amount in words + Bank -->
            <div class="flex-1 space-y-4">
              <!-- Amount in Words -->
              <div class="bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-3">
                <p class="text-[10px] text-gray-400 font-semibold uppercase">Amount in Words</p>
                <p class="text-sm font-bold text-yellow-800 italic mt-0.5">{{invoice.amountInWords}}</p>
              </div>
              <!-- Bank Details -->
              <div class="bg-[#f0f4f8] border border-gray-200 rounded-xl px-5 py-3">
                <p class="text-[10px] text-gray-400 font-semibold uppercase">Bank Details</p>
                <p class="text-sm text-gray-600 mt-1">Bank: {{invoice.company.bankName}}</p>
                <p class="text-sm text-gray-600">A/C Name: {{invoice.company.bankAccountName}}</p>
                <p class="text-sm font-bold text-[#1e3a5f]">A/C No: {{invoice.company.bankAccountNo}}</p>
                <p class="text-sm font-bold text-[#1e3a5f]">IFSC: {{invoice.company.bankIFSC}}</p>
              </div>
            </div>

            <!-- Right: Totals -->
            <div class="w-64">
              <div class="border border-gray-200 rounded-xl overflow-hidden">
                <div class="flex justify-between px-4 py-2.5 border-b border-gray-100">
                  <span class="text-sm text-gray-500 font-medium">Sub Total</span>
                  <span class="text-sm font-bold text-[#1e3a5f]">{{invoice.subTotal | number:'1.2-2'}}</span>
                </div>
                <div *ngIf="invoice.cgstAmount > 0" class="flex justify-between px-4 py-2.5 border-b border-gray-100">
                  <span class="text-sm text-gray-500">CGST {{'@'}} {{invoice.cgstRate}}%</span>
                  <span class="text-sm font-semibold text-[#1e3a5f]">{{invoice.cgstAmount | number:'1.2-2'}}</span>
                </div>
                <div *ngIf="invoice.sgstAmount > 0" class="flex justify-between px-4 py-2.5 border-b border-gray-100">
                  <span class="text-sm text-gray-500">SGST {{'@'}} {{invoice.sgstRate}}%</span>
                  <span class="text-sm font-semibold text-[#1e3a5f]">{{invoice.sgstAmount | number:'1.2-2'}}</span>
                </div>
                <div *ngIf="invoice.igstAmount > 0" class="flex justify-between px-4 py-2.5 border-b border-gray-100">
                  <span class="text-sm text-gray-500">IGST {{'@'}} {{invoice.igstRate}}%</span>
                  <span class="text-sm font-semibold text-[#1e3a5f]">{{invoice.igstAmount | number:'1.2-2'}}</span>
                </div>
                <div class="flex justify-between px-4 py-3 bg-[#1e3a5f]">
                  <span class="text-sm text-white font-semibold">GRAND TOTAL</span>
                  <span class="text-base text-white font-bold">{{invoice.grandTotal | number:'1.2-2'}}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Signature -->
          <div class="mt-10 flex justify-between items-end">
            <span [class]="'px-4 py-1.5 rounded-full text-xs font-semibold ' + statusClass(invoice.status)">{{invoice.status}}</span>
            <div class="text-center">
              <p class="font-bold text-[#1e3a5f]">For {{invoice.company.name}}</p>
              <div class="w-40 border-b border-gray-300 mt-10 mb-1"></div>
              <p class="text-xs text-gray-400">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class InvoiceViewComponent implements OnInit {
  invoice: Invoice | null = null;

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.getInvoice(id).subscribe(inv => this.invoice = inv);
  }

  getMetadata() {
    if (!this.invoice) return [];
    const i = this.invoice;
    return [
      { label: 'INVOICE NO', value: i.invoiceNo, highlight: true },
      { label: 'INVOICE DATE', value: new Date(i.invoiceDate).toLocaleDateString('en-GB') },
      { label: 'PO NUMBER', value: i.purchaseOrderNumber },
      { label: 'PO DATE', value: i.purchaseOrderDate ? new Date(i.purchaseOrderDate).toLocaleDateString('en-GB') : '-' },
      { label: 'PLACE OF SUPPLY', value: i.placeOfSupply },
      { label: 'DELIVERY DATE', value: i.deliveryDate || '-' },
    ];
  }

  statusClass(status: string): string {
    switch (status) {
      case 'Draft': return 'bg-amber-100 text-amber-800';
      case 'Sent': return 'bg-blue-100 text-blue-800';
      case 'Paid': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  downloadPdf() {
    this.api.downloadInvoicePdf(this.invoice!.id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.invoice!.invoiceNo.replace(/\//g, '-')}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
