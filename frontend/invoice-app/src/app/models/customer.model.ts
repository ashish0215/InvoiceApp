export interface Customer {
  id: string;
  companyId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  gstState: string;
  stateCode: number;
  createdAt: string;
}

export interface CreateCustomerRequest {
  companyId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  gstState: string;
  stateCode: number;
}
