import { CreateInvoiceRequest } from './invoice.model';

export type AgentRole = 'user' | 'assistant' | 'system';

export interface AgentMessage {
  role: AgentRole;
  content: string;
}

export interface AgentChatRequest {
  messages: AgentMessage[];
}

export interface AgentInvoicePreviewItem {
  description: string;
  sachsn: string;
  unit: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface AgentInvoicePreview {
  companyId: string;
  companyName: string;
  customerId: string;
  customerName: string;
  invoiceDate: string;
  gstRate: number;
  subTotal: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  grandTotal: number;
  items: AgentInvoicePreviewItem[];
  createRequest: CreateInvoiceRequest;
}

export interface ToolCallLog {
  tool: string;
  arguments: string;
  result: string;
}

export interface AgentChatResponse {
  reply: string;
  invoicePreview: AgentInvoicePreview | null;
  toolCalls: ToolCallLog[];
}

// Frontend-only: a message as rendered in the chat UI (includes optional preview)
export interface ChatBubble {
  role: AgentRole;
  content: string;
  preview?: AgentInvoicePreview | null;
  pending?: boolean;
}
