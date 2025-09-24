import { Country, Customer, Item, Invoice, InvoiceLine, LineTotals, InvoiceTotals } from '../types/models';
import { mockCountries, mockCustomers, mockItems, makeId, getNextInvoiceNo } from './mockData';

// Data versioning system
interface DataVersion {
  version: number;
  lastUpdated: string;
}

const currentDataVersion = 1;
const dataVersionKey = 'fatora:dataVersion';

// In-memory arrays
let countries: Country[] = [...mockCountries];
let customers: Customer[] = [...mockCustomers];
let items: Item[] = [...mockItems];
let invoices: Invoice[] = [];

// storage keys
const storageKeys = {
  countries: 'fatora-countries',
  customers: 'fatora-customers',
  items: 'fatora-items',
  invoices: 'fatora-invoices',
};

// Applies data migrations when storage version changes (placeholder for future updates)
const migrateData = (data: any, fromVersion: number): any => {
  // can add data updates here if needed
  if (fromVersion < 1) {
    // future migrations
    console.log(`updating data from version ${fromVersion} to ${currentDataVersion}`);
  }
  return data;
};

// Reads current data version from localStorage
const getDataVersion = (): DataVersion => {
  try {
    const stored = localStorage.getItem(dataVersionKey);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.log('Error reading data version:', err);
  }
  return { version: 0, lastUpdated: new Date().toISOString() };
};

// Writes current data version to localStorage
const setDataVersion = (version: DataVersion): void => {
  try {
    localStorage.setItem(dataVersionKey, JSON.stringify(version));
  } catch (err) {
    console.log('Error saving data version:', err);
  }
};

// Load from localStorage on initialization with migration
// Loads entities from localStorage and migrates if needed
const loadFromStorage = () => {
  const currentVersion = getDataVersion();
  
  try {
    const storedCountries = localStorage.getItem(storageKeys.countries);
    if (storedCountries) {
      const parsedData = JSON.parse(storedCountries);
      countries = migrateData(parsedData, currentVersion.version);
    }

    const storedCustomers = localStorage.getItem(storageKeys.customers);
    if (storedCustomers) {
      const parsedData = JSON.parse(storedCustomers);
      customers = migrateData(parsedData, currentVersion.version);
    }

    const storedItems = localStorage.getItem(storageKeys.items);
    if (storedItems) {
      const parsedData = JSON.parse(storedItems);
      items = migrateData(parsedData, currentVersion.version);
    }

    const storedInvoices = localStorage.getItem(storageKeys.invoices);
    if (storedInvoices) {
      const parsedData = JSON.parse(storedInvoices);
      invoices = migrateData(parsedData, currentVersion.version);
    }
  } catch (err) {
    console.log('Error loading data:', err);
  }
  
  // update data version
  if (currentVersion.version < currentDataVersion) {
    setDataVersion({
      version: currentDataVersion,
      lastUpdated: new Date().toISOString()
    });
  }
};

// save data to storage
// Persists the given list to localStorage under its key
const saveToStorage = (key: keyof typeof storageKeys, data: any) => {
  try {
    localStorage.setItem(storageKeys[key], JSON.stringify(data));
  } catch (err) {
    console.log('Error saving data:', err);
  }
};

// Initialize store by loading persisted data
loadFromStorage();

// calculate totals
// Computes totals for a single invoice line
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

// Computes invoice totals across all lines
export const computeInvoice = (invoice: { lines: InvoiceLine[] }): InvoiceTotals => {
  let subtotal = 0;
  let totalVat = 0;

  for (let lineIndex = 0; lineIndex < invoice.lines.length; lineIndex++) {
    const line = invoice.lines[lineIndex];
    const totals = computeLine(line);
    subtotal += totals.line;
    totalVat += totals.vat;
  }

  const grandTotal = subtotal + totalVat;
  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const roundedTotalVat = Math.round(totalVat * 100) / 100;
  const roundedGrandTotal = Math.round(grandTotal * 100) / 100;

  return {
    subtotal: roundedSubtotal,
    totalVat: roundedTotalVat,
    grandTotal: roundedGrandTotal,
  };
};

export const listCountries = (): Country[] => countries;

// We do not transform country names; UI shows whatever user entered

// Creates a country and persists it
export const createCountry = (countryData: { code: string; name: string }): Country => {
  const country: Country = {
    id: makeId(),
    code: countryData.code.trim(),
    name: countryData.name.trim(),
  };
  countries.push(country);
  saveToStorage('countries', countries);
  return country;
};

// Updates an existing country
export const updateCountry = (id: string, countryData: { code?: string; name?: string }): Country | null => {
  let foundIndex = -1;
  for (let countryIndex = 0; countryIndex < countries.length; countryIndex++) {
    if (countries[countryIndex].id === id) {
      foundIndex = countryIndex;
      break;
    }
  }
  
  if (foundIndex === -1) {
    return null;
  }
  
  const updatedData = Object.assign({}, countryData);
  if (updatedData.code) {
    updatedData.code = updatedData.code.trim();
  }
  if (updatedData.name) {
    updatedData.name = updatedData.name.trim();
  }
  
  const currentCountry = countries[foundIndex];
  const newCountry = Object.assign({}, currentCountry, updatedData);
  countries[foundIndex] = newCountry;
  saveToStorage('countries', countries);
  return newCountry;
};

// Deletes a country by id
export const deleteCountry = (id: string): boolean => {
  let foundIndex = -1;
  for (let countryIndex = 0; countryIndex < countries.length; countryIndex++) {
    if (countries[countryIndex].id === id) {
      foundIndex = countryIndex;
      break;
    }
  }
  
  if (foundIndex === -1) {
    return false;
  }
  
  const newCountries = [];
  for (let countryIndex = 0; countryIndex < countries.length; countryIndex++) {
    if (countryIndex !== foundIndex) {
      newCountries.push(countries[countryIndex]);
    }
  }
  countries = newCountries;
  saveToStorage('countries', countries);
  return true;
};

export const listCustomers = (): Customer[] => customers;

// We do not transform customer names; UI shows whatever user entered

// Creates a new customer and persists it
export const createCustomer = (customerData: { name: string; mobile: string; email: string }): Customer => {
  const customer: Customer = {
    id: makeId(),
    name: customerData.name.trim(),
    mobile: customerData.mobile.trim(),
    email: customerData.email.trim(),
  };
  customers.push(customer);
  saveToStorage('customers', customers);
  return customer;
};

// Updates an existing customer
export const updateCustomer = (id: string, customerData: { name?: string; mobile?: string; email?: string }): Customer | null => {
  let foundIndex = -1;
  for (let customerIndex = 0; customerIndex < customers.length; customerIndex++) {
    if (customers[customerIndex].id === id) {
      foundIndex = customerIndex;
      break;
    }
  }
  
  if (foundIndex === -1) {
    return null;
  }
  
  const updatedData = Object.assign({}, customerData);
  if (updatedData.name) {
    updatedData.name = updatedData.name.trim();
  }
  if (updatedData.mobile) {
    updatedData.mobile = updatedData.mobile.trim();
  }
  if (updatedData.email) {
    updatedData.email = updatedData.email.trim();
  }
  
  const currentCustomer = customers[foundIndex];
  const newCustomer = Object.assign({}, currentCustomer, updatedData);
  customers[foundIndex] = newCustomer;
  saveToStorage('customers', customers);
  return newCustomer;
};

// Deletes a customer by id
export const deleteCustomer = (id: string): boolean => {
  let foundIndex = -1;
  for (let customerIndex = 0; customerIndex < customers.length; customerIndex++) {
    if (customers[customerIndex].id === id) {
      foundIndex = customerIndex;
      break;
    }
  }
  
  if (foundIndex === -1) {
    return false;
  }
  
  const newCustomers = [];
  for (let customerIndex = 0; customerIndex < customers.length; customerIndex++) {
    if (customerIndex !== foundIndex) {
      newCustomers.push(customers[customerIndex]);
    }
  }
  customers = newCustomers;
  saveToStorage('customers', customers);
  return true;
};

export const listItems = (): Item[] => items;

// We do not transform item names; UI shows whatever user entered

export const listInvoices = (): Invoice[] => invoices;

// Creates an invoice, computes totals, then persists it
export const createInvoice = (invoiceData: { date: string; customerId: string; remarks?: string; lines: InvoiceLine[] }): Invoice => {
  const totals = computeInvoice(invoiceData);
  const invoice: Invoice = {
    id: makeId(),
    invoiceNo: getNextInvoiceNo(),
    date: invoiceData.date,
    customerId: invoiceData.customerId,
    remarks: invoiceData.remarks,
    lines: invoiceData.lines,
    subtotal: totals.subtotal,
    totalVat: totals.totalVat,
    grandTotal: totals.grandTotal,
  };
  invoices.push(invoice);
  saveToStorage('invoices', invoices);
  return invoice;
};

// Returns invoice by id, or null if not found
export const getInvoiceById = (id: string): Invoice | null => {
  for (let invoiceIndex = 0; invoiceIndex < invoices.length; invoiceIndex++) {
    if (invoices[invoiceIndex].id === id) {
      return invoices[invoiceIndex];
    }
  }
  return null;
};
