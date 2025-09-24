export interface Country {
  id: string;
  code: string;
  name: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
}

export interface Item {
  id: string;
  code: string;
  name: string;
  price: number;
  defaultVatPercent?: number;
}

export interface InvoiceLine {
  itemId: string;
  price: number;
  qty: number;
  vatPercent: number;
}

export interface InvoiceHeader {
  id: string;
  invoiceNo: string;
  date: string;
  customerId: string;
  remarks?: string;
}

export interface Invoice extends InvoiceHeader {
  lines: InvoiceLine[];
  subtotal: number;
  totalVat: number;
  grandTotal: number;
}

export type Lang = 'en' | 'ar';

export interface LineTotals {
  line: number;
  vat: number;
  grand: number;
}

export interface InvoiceTotals {
  subtotal: number;
  totalVat: number;
  grandTotal: number;
}
