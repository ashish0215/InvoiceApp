import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Company } from '../../models/company.model';
import { InvoiceListItem } from '../../models/invoice.model';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="py-8 px-2">

      <!-- SuperAdmin Overview -->
      <div *ngIf="isSuperAdmin && adminOverview.length > 0">
        <div class="flex justify-between items-center mb-8">
          <div>
            <h1 class="text-3xl font-bold text-white">Admin Overview</h1>
            <p class="text-indigo-300/70 mt-1">All admins and their business data</p>
          </div>
        </div>

        <div class="space-y-6 mb-10">
          <div *ngFor="let admin of adminOverview" class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <!-- Admin Header -->
            <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between"
                 [style.border-left]="'4px solid ' + (admin.role === 'SuperAdmin' ? '#f59e0b' : '#6366f1')">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                     [style.background]="admin.role === 'SuperAdmin' ? 'linear-gradient(135deg, #f59e0b, #f97316)' : 'linear-gradient(135deg, #6366f1, #4f46e5)'">
                  {{admin.name?.charAt(0)}}
                </div>
                <div>
                  <p class="font-bold text-gray-800">{{admin.name}}</p>
                  <p class="text-xs text-gray-400">{{admin.email}}</p>
                </div>
                <span *ngIf="admin.role === 'SuperAdmin'" class="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full text-xs font-semibold ml-2">SuperAdmin</span>
              </div>
              <div class="flex gap-6 text-center">
                <div>
                  <p class="text-2xl font-bold text-gray-800">{{admin.totalInvoices}}</p>
                  <p class="text-xs text-gray-400">Invoices</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-indigo-600">{{admin.totalRevenue | number:'1.0-0'}}</p>
                  <p class="text-xs text-gray-400">Revenue</p>
                </div>
              </div>
            </div>

            <!-- Companies under this admin -->
            <div *ngIf="admin.companies.length > 0" class="px-6 py-3">
              <div *ngFor="let comp of admin.companies" class="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs">
                    {{comp.name?.charAt(0)}}
                  </div>
                  <div>
                    <p class="font-semibold text-gray-700 text-sm">{{comp.name}}</p>
                    <p class="text-xs text-gray-400">GSTIN: {{comp.gstin}}</p>
                  </div>
                </div>
                <div class="flex gap-4 text-xs">
                  <span class="bg-blue-50 text-blue-700 px-2 py-1 rounded-lg font-medium">{{comp.invoiceCount}} invoices</span>
                  <span class="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg font-medium">{{comp.totalRevenue | number:'1.0-0'}}</span>
                  <span *ngIf="comp.draftCount > 0" class="bg-amber-50 text-amber-700 px-2 py-1 rounded-lg font-medium">{{comp.draftCount}} draft</span>
                  <span *ngIf="comp.paidCount > 0" class="bg-green-50 text-green-700 px-2 py-1 rounded-lg font-medium">{{comp.paidCount}} paid</span>
                </div>
              </div>
            </div>
            <div *ngIf="admin.companies.length === 0" class="px-6 py-4 text-sm text-gray-400 italic">No companies yet</div>
          </div>
        </div>

        <hr class="border-white/10 mb-8">
      </div>

      <!-- Regular Dashboard Header -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 class="text-3xl font-bold text-white">{{isSuperAdmin ? 'Company Dashboard' : 'Dashboard'}}</h1>
          <p class="text-indigo-300/70 mt-1">{{isSuperAdmin ? 'Select a company to view details' : 'Manage your invoices and track revenue'}}</p>
        </div>
        <div class="flex gap-3 items-center">
          <select [(ngModel)]="selectedCompanyId" (ngModelChange)="onCompanyChange()"
                  class="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-2.5 text-sm outline-none min-w-[220px]">
            <option value="" class="text-gray-800">Select Company</option>
            <option *ngFor="let c of companies" [value]="c.id" class="text-gray-800">{{c.name}}</option>
          </select>
          <a routerLink="/companies" class="btn-primary whitespace-nowrap">Manage Companies</a>
        </div>
      </div>

      <!-- Stats Cards -->
      <div *ngIf="selectedCompanyId" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white/50">Total Invoices</p>
              <p class="text-3xl font-bold text-white mt-1">{{invoices.length}}</p>
            </div>
            <div class="bg-blue-100 rounded-xl p-3">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
          </div>
        </div>
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white/50">Draft</p>
              <p class="text-3xl font-bold text-amber-500 mt-1">{{draftCount}}</p>
            </div>
            <div class="bg-amber-100 rounded-xl p-3">
              <svg class="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
            </div>
          </div>
        </div>
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white/50">Sent</p>
              <p class="text-3xl font-bold text-emerald-500 mt-1">{{sentCount}}</p>
            </div>
            <div class="bg-emerald-100 rounded-xl p-3">
              <svg class="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>
        </div>
        <div class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white/50">Total Revenue</p>
              <p class="text-3xl font-bold text-indigo-600 mt-1">{{totalRevenue | number:'1.0-0'}}</p>
            </div>
            <div class="bg-indigo-100 rounded-xl p-3">
              <svg class="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div *ngIf="selectedCompanyId" class="flex gap-3 mb-6">
        <a [routerLink]="['/invoices/create']" [queryParams]="{companyId: selectedCompanyId}" class="btn-success">
          + New Invoice
        </a>
        <a [routerLink]="['/customers']" [queryParams]="{companyId: selectedCompanyId}" class="btn-secondary">
          Manage Customers
        </a>
      </div>

      <!-- Charts -->
      <div *ngIf="selectedCompanyId && invoices.length > 0" class="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-8">
        <div class="lg:col-span-3 bg-white rounded-2xl shadow-xl border border-gray-100 p-5">
          <h3 class="text-sm font-semibold text-gray-800 mb-3">Monthly Revenue</h3>
          <canvas id="revenueChart" height="80"></canvas>
        </div>
        <div class="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 flex flex-col items-center">
          <h3 class="text-sm font-semibold text-gray-800 mb-3 self-start">Invoice Status</h3>
          <div class="w-48 h-48">
            <canvas id="statusChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Invoice Table -->
      <div *ngIf="selectedCompanyId && invoices.length > 0" class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100">
          <h2 class="text-lg font-semibold text-gray-800">Recent Invoices</h2>
        </div>
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <tr>
              <th class="px-6 py-4 text-left">Invoice No</th>
              <th class="px-6 py-4 text-left">Date</th>
              <th class="px-6 py-4 text-left">Customer</th>
              <th class="px-6 py-4 text-right">Amount</th>
              <th class="px-6 py-4 text-center">Status</th>
              <th class="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let inv of invoices" class="hover:bg-blue-50 transition-colors duration-150">
              <td class="px-6 py-4 font-semibold text-indigo-600">{{inv.invoiceNo}}</td>
              <td class="px-6 py-4 text-gray-500">{{inv.invoiceDate | date:'d MMM yyyy'}}</td>
              <td class="px-6 py-4 text-gray-700">{{inv.customerName}}</td>
              <td class="px-6 py-4 text-right font-bold text-gray-900">{{inv.grandTotal | number:'1.2-2'}}</td>
              <td class="px-6 py-4 text-center">
                <span [class]="'px-3 py-1 rounded-full text-xs font-semibold ' + statusClass(inv.status)">{{inv.status}}</span>
              </td>
              <td class="px-6 py-4 text-center">
                <a [routerLink]="['/invoices', inv.id]" class="text-blue-600 hover:text-blue-800 font-medium mr-4 transition-colors">View</a>
                <button (click)="downloadPdf(inv.id)" class="text-emerald-600 hover:text-emerald-800 font-medium transition-colors">PDF</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div *ngIf="!selectedCompanyId" class="text-center mt-24">
        <div class="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 max-w-lg mx-auto">
          <div class="bg-blue-100 rounded-2xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center">
            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
          </div>
          <h2 class="text-xl font-bold text-gray-800 mb-2">Select a Company</h2>
          <p class="text-gray-500 mb-6">Choose a company from the dropdown above to view invoices</p>
          <a routerLink="/companies" class="btn-primary inline-block">Create New Company</a>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  companies: Company[] = [];
  invoices: InvoiceListItem[] = [];
  selectedCompanyId = '';
  totalRevenue = 0;
  draftCount = 0;
  sentCount = 0;
  paidCount = 0;
  isSuperAdmin = false;
  adminOverview: any[] = [];
  revenueChart: Chart | null = null;
  statusChart: Chart | null = null;

  constructor(private api: ApiService, private authService: AuthService) {
    Chart.register(...registerables);
  }

  ngOnInit() {
    this.isSuperAdmin = this.authService.isSuperAdmin();
    if (this.isSuperAdmin) {
      this.authService.getAdminOverview().subscribe(data => this.adminOverview = data);
    }
    this.api.getCompanies().subscribe(c => {
      this.companies = c;
      if (c.length > 0) {
        this.selectedCompanyId = c[0].id;
        this.onCompanyChange();
      }
    });
  }

  onCompanyChange() {
    if (!this.selectedCompanyId) return;
    this.api.getInvoices(this.selectedCompanyId).subscribe(inv => {
      this.invoices = inv;
      this.totalRevenue = inv.reduce((sum, i) => sum + i.grandTotal, 0);
      this.draftCount = inv.filter(i => i.status === 'Draft').length;
      this.sentCount = inv.filter(i => i.status === 'Sent').length;
      this.paidCount = inv.filter(i => i.status === 'Paid').length;
      setTimeout(() => this.buildCharts(), 100);
    });
  }

  buildCharts() {
    this.buildRevenueChart();
    this.buildStatusChart();
  }

  buildRevenueChart() {
    if (this.revenueChart) this.revenueChart.destroy();
    const canvas = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Group invoices by month
    const monthlyData: { [key: string]: number } = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    months.forEach(m => monthlyData[m] = 0);

    this.invoices.forEach(inv => {
      const date = new Date(inv.invoiceDate);
      const month = months[date.getMonth()];
      monthlyData[month] += inv.grandTotal;
    });

    this.revenueChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [{
          label: 'Revenue',
          data: months.map(m => monthlyData[m]),
          backgroundColor: 'rgba(99, 102, 241, 0.8)',
          borderColor: 'rgba(99, 102, 241, 1)',
          borderWidth: 1,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e3a5f',
            titleFont: { size: 13 },
            bodyFont: { size: 12 },
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: (ctx) => ' ' + (ctx.parsed?.y ?? 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.05)' },
            ticks: {
              callback: (value) => Number(value) >= 1000 ? (Number(value) / 1000).toFixed(0) + 'K' : value,
              font: { size: 11 },
              color: '#94a3b8'
            }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 }, color: '#94a3b8' }
          }
        }
      }
    });
  }

  buildStatusChart() {
    if (this.statusChart) this.statusChart.destroy();
    const canvas = document.getElementById('statusChart') as HTMLCanvasElement;
    if (!canvas) return;

    this.statusChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Draft', 'Sent', 'Paid'],
        datasets: [{
          data: [this.draftCount, this.sentCount, this.paidCount],
          backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'],
          borderWidth: 0,
          spacing: 4,
          borderRadius: 6,
        }]
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              usePointStyle: true,
              pointStyleWidth: 10,
              font: { size: 12 }
            }
          },
          tooltip: {
            backgroundColor: '#1e3a5f',
            padding: 12,
            cornerRadius: 10,
          }
        }
      }
    });
  }

  statusClass(status: string): string {
    switch (status) {
      case 'Draft': return 'bg-amber-100 text-amber-800';
      case 'Sent': return 'bg-blue-100 text-blue-800';
      case 'Paid': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  downloadPdf(id: string) {
    this.api.downloadInvoicePdf(id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
