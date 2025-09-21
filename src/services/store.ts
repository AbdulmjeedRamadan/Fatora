import { Country, Customer, Item, Invoice, InvoiceLine, LineTotals, InvoiceTotals } from '../types/models';
import { mockCountries, mockCustomers, mockItems, genId, nextInvoiceNo } from './mockData';

// In-memory arrays
let countries: Country[] = [...mockCountries];
let customers: Customer[] = [...mockCustomers];
let items: Item[] = [...mockItems];
let invoices: Invoice[] = [];

// localStorage keys
const STORAGE_KEYS = {
  countries: 'sales-mini-countries',
  customers: 'sales-mini-customers',
  items: 'sales-mini-items',
  invoices: 'sales-mini-invoices',
};

// Load from localStorage on initialization
const loadFromStorage = () => {
  try {
    const storedCountries = localStorage.getItem(STORAGE_KEYS.countries);
    if (storedCountries) {
      countries = JSON.parse(storedCountries);
    }

    const storedCustomers = localStorage.getItem(STORAGE_KEYS.customers);
    if (storedCustomers) {
      customers = JSON.parse(storedCustomers);
    }

    const storedItems = localStorage.getItem(STORAGE_KEYS.items);
    if (storedItems) {
      items = JSON.parse(storedItems);
    }

    const storedInvoices = localStorage.getItem(STORAGE_KEYS.invoices);
    if (storedInvoices) {
      invoices = JSON.parse(storedInvoices);
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }
};

// Save to localStorage
const saveToStorage = (key: keyof typeof STORAGE_KEYS, data: any) => {
  try {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

// Initialize store
loadFromStorage();

// Computation helpers
export const computeLine = (line: InvoiceLine): LineTotals => {
  const lineTotal = line.price * line.qty;
  const vat = lineTotal * (line.vatPercent / 100);
  const grand = lineTotal + vat;
  
  return {
    line: Math.round(lineTotal * 100) / 100,
    vat: Math.round(vat * 100) / 100,
    grand: Math.round(grand * 100) / 100,
  };
};

export const computeInvoice = (invoice: { lines: InvoiceLine[] }): InvoiceTotals => {
  let subtotal = 0;
  let totalVat = 0;

  invoice.lines.forEach(line => {
    const totals = computeLine(line);
    subtotal += totals.line;
    totalVat += totals.vat;
  });

  const grandTotal = subtotal + totalVat;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    totalVat: Math.round(totalVat * 100) / 100,
    grandTotal: Math.round(grandTotal * 100) / 100,
  };
};

// Countries CRUD
export const listCountries = (): Country[] => countries;

export const createCountry = (countryData: Omit<Country, 'id'>): Country => {
  const country: Country = {
    id: genId(),
    ...countryData,
  };
  countries.push(country);
  saveToStorage('countries', countries);
  return country;
};

export const updateCountry = (id: string, countryData: Partial<Omit<Country, 'id'>>): Country | null => {
  const index = countries.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  countries[index] = { ...countries[index], ...countryData };
  saveToStorage('countries', countries);
  return countries[index];
};

export const deleteCountry = (id: string): boolean => {
  const index = countries.findIndex(c => c.id === id);
  if (index === -1) return false;
  
  countries.splice(index, 1);
  saveToStorage('countries', countries);
  return true;
};

// Customers CRUD
export const listCustomers = (): Customer[] => customers;

export const createCustomer = (customerData: Omit<Customer, 'id'>): Customer => {
  const customer: Customer = {
    id: genId(),
    ...customerData,
  };
  customers.push(customer);
  saveToStorage('customers', customers);
  return customer;
};

export const updateCustomer = (id: string, customerData: Partial<Omit<Customer, 'id'>>): Customer | null => {
  const index = customers.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  customers[index] = { ...customers[index], ...customerData };
  saveToStorage('customers', customers);
  return customers[index];
};

export const deleteCustomer = (id: string): boolean => {
  const index = customers.findIndex(c => c.id === id);
  if (index === -1) return false;
  
  customers.splice(index, 1);
  saveToStorage('customers', customers);
  return true;
};

// Items
export const listItems = (): Item[] => items;

// Invoices CRUD
export const listInvoices = (): Invoice[] => invoices;

export const createInvoice = (invoiceData: Omit<Invoice, 'id' | 'invoiceNo' | 'subtotal' | 'totalVat' | 'grandTotal'>): Invoice => {
  const totals = computeInvoice(invoiceData);
  const invoice: Invoice = {
    id: genId(),
    invoiceNo: nextInvoiceNo(),
    ...invoiceData,
    ...totals,
  };
  invoices.push(invoice);
  saveToStorage('invoices', invoices);
  return invoice;
};

export const getInvoiceById = (id: string): Invoice | null => {
  return invoices.find(invoice => invoice.id === id) || null;
};
