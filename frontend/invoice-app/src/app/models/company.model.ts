export interface Company {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  pan: string;
  stateCode: number;
  stateName: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  bankName: string;
  bankAccountName: string;
  bankAccountNo: string;
  bankIFSC: string;
  termsAndConditions: string;
  createdAt: string;
}

export interface CreateCompanyRequest {
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  pan: string;
  stateCode: number;
  stateName: string;
  invoicePrefix: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNo: string;
  bankIFSC: string;
  termsAndConditions: string;
}
