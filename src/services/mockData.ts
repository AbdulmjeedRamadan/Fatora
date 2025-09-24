import { Country, Customer, Item } from '../types/models';

export const makeId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

const invoiceKey = 'salesApp:lastInvoiceNo';

const getLastNum = (): number => {
  try {
    const saved = localStorage.getItem(invoiceKey);
    return saved ? parseInt(saved, 10) : 0;
  } catch (err) {
    console.log('Error reading invoice number:', err);
    return 0;
  }
};

const saveLastNumber = (number: number): void => {
  try {
    localStorage.setItem(invoiceKey, number.toString());
  } catch (err) {
    console.log('Error saving invoice number:', err);
  }
};

export const getNextInvoiceNo = (): string => {
  const lastNum = getLastNum();
  const nextNum = lastNum + 1;
  saveLastNumber(nextNum);
  return `INV-${nextNum.toString().padStart(4, '0')}`;
};

export const mockCountries: Country[] = [
  { id: makeId(), code: 'SA', name: 'السعودية' },
  { id: makeId(), code: 'AE', name: 'الإمارات' },
  { id: makeId(), code: 'KW', name: 'الكويت' },
  { id: makeId(), code: 'QA', name: 'قطر' },
  { id: makeId(), code: 'BH', name: 'البحرين' },
  { id: makeId(), code: 'OM', name: 'عُمان' },
];

export const mockCustomers: Customer[] = [
  { id: makeId(), name: 'أحمد محمد', mobile: '0501234567', email: 'ahmed@gmail.com' },
  { id: makeId(), name: 'فاطمة علي', mobile: '0509876543', email: 'fatima@hotmail.com' },
  { id: makeId(), name: 'عبدالله خالد', mobile: '0555667788', email: 'abdullah@yahoo.com' },
  { id: makeId(), name: 'نور سعد', mobile: '0567891234', email: 'noor@gmail.com' },
  { id: makeId(), name: 'محمد عبدالعزيز', mobile: '0544332211', email: 'mohammed@hotmail.com' },
  { id: makeId(), name: 'سارة أحمد', mobile: '0512345678', email: 'sarah@gmail.com' },
];

export const mockItems: Item[] = [
  { id: makeId(), code: 'LAP001', name: 'لابتوب', price: 2500.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'MOU001', name: 'ماوس لاسلكي', price: 85.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'USB001', name: 'كيبل USB', price: 25.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'MON001', name: 'شاشة 24 انش', price: 650.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'KEY001', name: 'كيبورد', price: 120.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'WEB001', name: 'كاميرا ويب', price: 180.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'HEA001', name: 'سماعات', price: 250.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'TAB001', name: 'تابلت', price: 800.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'PHO001', name: 'جوال ذكي', price: 1500.00, defaultVatPercent: 15 },
  { id: makeId(), code: 'POW001', name: 'باور بانك', price: 95.00, defaultVatPercent: 15 },
];
