import { Country, Customer, Item } from '../types/models';

export const genId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

let invoiceCounter = 1;
export const nextInvoiceNo = (): string => {
  const invoiceNo = `INV-${invoiceCounter.toString().padStart(4, '0')}`;
  invoiceCounter++;
  return invoiceNo;
};

export const mockCountries: Country[] = [
  { id: genId(), code: 'US', name: 'United States' },
  { id: genId(), code: 'CA', name: 'Canada' },
  { id: genId(), code: 'UK', name: 'United Kingdom' },
];

export const mockCustomers: Customer[] = [
  { id: genId(), name: 'John Smith', mobile: '+1-555-0123', email: 'john@example.com' },
  { id: genId(), name: 'Sarah Johnson', mobile: '+1-555-0124', email: 'sarah@example.com' },
  { id: genId(), name: 'Mike Wilson', mobile: '+1-555-0125', email: 'mike@example.com' },
  { id: genId(), name: 'Emily Davis', mobile: '+1-555-0126', email: 'emily@example.com' },
  { id: genId(), name: 'David Brown', mobile: '+1-555-0127', email: 'david@example.com' },
];

export const mockItems: Item[] = [
  { id: genId(), name: 'Laptop Computer', price: 999.99 },
  { id: genId(), name: 'Wireless Mouse', price: 29.99 },
  { id: genId(), name: 'USB Cable', price: 12.99 },
  { id: genId(), name: 'Monitor 24"', price: 299.99 },
  { id: genId(), name: 'Keyboard', price: 79.99 },
  { id: genId(), name: 'Webcam', price: 89.99 },
  { id: genId(), name: 'Headphones', price: 149.99 },
  { id: genId(), name: 'Tablet', price: 399.99 },
  { id: genId(), name: 'Smartphone', price: 699.99 },
  { id: genId(), name: 'Power Bank', price: 49.99 },
];
