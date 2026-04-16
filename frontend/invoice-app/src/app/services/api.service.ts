import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Company, CreateCompanyRequest } from '../models/company.model';
import { Customer, CreateCustomerRequest } from '../models/customer.model';
import { Invoice, InvoiceListItem, CreateInvoiceRequest } from '../models/invoice.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = (window.location.hostname === 'localhost') ? 'http://localhost:5062/api' : '/api';

  constructor(private http: HttpClient) {}

  // Companies
  getCompanies(): Observable<Company[]> {
    return this.http.get<Company[]>(`${this.baseUrl}/companies`);
  }
  getCompany(id: string): Observable<Company> {
    return this.http.get<Company>(`${this.baseUrl}/companies/${id}`);
  }
  createCompany(data: CreateCompanyRequest): Observable<Company> {
    return this.http.post<Company>(`${this.baseUrl}/companies`, data);
  }
  updateCompany(id: string, data: CreateCompanyRequest): Observable<Company> {
    return this.http.put<Company>(`${this.baseUrl}/companies/${id}`, data);
  }
  deleteCompany(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/companies/${id}`);
  }

  // Customers
  getCustomers(companyId: string): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers/company/${companyId}`);
  }
  getCustomer(id: string): Observable<Customer> {
    return this.http.get<Customer>(`${this.baseUrl}/customers/${id}`);
  }
  createCustomer(data: CreateCustomerRequest): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/customers`, data);
  }
  updateCustomer(id: string, data: any): Observable<Customer> {
    return this.http.put<Customer>(`${this.baseUrl}/customers/${id}`, data);
  }
  deleteCustomer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/customers/${id}`);
  }

  // Invoices
  getInvoices(companyId: string): Observable<InvoiceListItem[]> {
    return this.http.get<InvoiceListItem[]>(`${this.baseUrl}/invoices/company/${companyId}`);
  }
  getInvoice(id: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.baseUrl}/invoices/${id}`);
  }
  createInvoice(data: CreateInvoiceRequest): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.baseUrl}/invoices`, data);
  }
  updateInvoice(id: string, data: any): Observable<Invoice> {
    return this.http.put<Invoice>(`${this.baseUrl}/invoices/${id}`, data);
  }
  deleteInvoice(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/invoices/${id}`);
  }
  downloadInvoicePdf(id: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/invoices/${id}/pdf`, { responseType: 'blob' });
  }
}
