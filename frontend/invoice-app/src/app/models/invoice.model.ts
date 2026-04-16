import { Company } from './company.model';
import { Customer } from './customer.model';

export interface InvoiceItem {
  id?: string;
  sNo: number;
  description: string;
  sachsn: string;
  unit: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface CreateInvoiceRequest {
  companyId: string;
  customerId: string;
  invoiceDate: string;
  purchaseOrderNumber: string;
  purchaseOrderDate: string | null;
  placeOfSupply: string;
  deliveryDate: string;
  gstRate: number;
  notes: string;
  items: { description: string; sachsn: string; unit: string; qty: number; rate: number }[];
}

export interface Invoice {
  id: string;
  companyId: string;
  customerId: string;
  invoiceNo: string;
  invoiceDate: string;
  purchaseOrderNumber: string;
  purchaseOrderDate: string | null;
  placeOfSupply: string;
  deliveryDate: string;
  subTotal: number;
  gstRate: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  grandTotal: number;
  amountInWords: string;
  notes: string;
  status: string;
  company: Company;
  customer: Customer;
  items: InvoiceItem[];
  createdAt: string;
}

export interface InvoiceListItem {
  id: string;
  invoiceNo: string;
  invoiceDate: string;
  customerName: string;
  grandTotal: number;
  status: string;
  createdAt: string;
}
