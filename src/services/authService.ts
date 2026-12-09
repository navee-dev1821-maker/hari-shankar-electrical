import type { AuthActivityLog, Customer, EstimateItem, SavedQuote } from '../types';
import { assertOwnerSession } from './productService';
import { syncCollectionToCloud } from './firebaseConfig';

const CUSTOMERS_STORAGE_KEY = 'hs_customers_v1';
const CUSTOMER_SESSION_KEY = 'hs_electrical_customer_session_v1';
const SAVED_QUOTES_STORAGE_KEY = 'hs_saved_quotes_v1';
const AUTH_HISTORY_STORAGE_KEY = 'hs_auth_logs_v1';

function readWithLegacyFallback(newKey: string, legacyKey: string): string | null {
  const current = localStorage.getItem(newKey);
  if (current !== null) return current;
  const legacy = localStorage.getItem(legacyKey);
  if (legacy !== null) {
    localStorage.setItem(newKey, legacy);
    return legacy;
  }
  return null;
}

export interface CustomerSignUpInput {
  fullName: string;
  mobile: string;
  identifier: string; // Email or Username
  password: string;
  address?: string;
}

export interface CustomerPublicProfile {
  id: string;
  fullName: string;
  mobile: string;
  identifier: string;
  address?: string;
  joinedAt: string;
  loginCount: number;
  role: 'customer';
}

function formatISTDateTime(date: Date = new Date()): string {
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function toPublicProfile(c: Customer): CustomerPublicProfile {
  return {
    id: c.id,
    fullName: c.fullName,
    mobile: c.mobile,
    identifier: c.identifier,
    address: c.address,
    joinedAt: c.joinedAt,
    loginCount: c.loginCount ?? 1,
    role: 'customer',
  };
}

function getAllCustomersRaw(): Customer[] {
  try {
    const raw = readWithLegacyFallback(
      CUSTOMERS_STORAGE_KEY,
      'hs_electrical_customers_v1'
    );
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as Customer[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllCustomersRaw(customers: Customer[]): void {
  localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(customers));
  void syncCollectionToCloud('customers', customers);
}

function getAllQuotesRaw(): SavedQuote[] {
  try {
    const raw = readWithLegacyFallback(
      SAVED_QUOTES_STORAGE_KEY,
      'hs_electrical_saved_quotes_v1'
    );
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as SavedQuote[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllQuotesRaw(quotes: SavedQuote[]): void {
  localStorage.setItem(SAVED_QUOTES_STORAGE_KEY, JSON.stringify(quotes));
  void syncCollectionToCloud('savedQuotes', quotes);
}

function getAllAuthHistoryRaw(): AuthActivityLog[] {
  try {
    const raw = readWithLegacyFallback(
      AUTH_HISTORY_STORAGE_KEY,
      'hs_electrical_auth_history_v1'
    );
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as AuthActivityLog[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function recordAuthActivity(
  eventType: 'SIGN_UP' | 'LOGIN',
  customer: Customer
): void {
  const now = new Date();
  const entry: AuthActivityLog = {
    id: `auth-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eventType,
    customerId: customer.id,
    fullName: customer.fullName,
    mobile: customer.mobile,
    identifier: customer.identifier,
    address: customer.address,
    timestamp: now.toISOString(),
    formattedTime: formatISTDateTime(now),
    loginCount: customer.loginCount ?? 1,
  };
  const next = [entry, ...getAllAuthHistoryRaw()].slice(0, 500);
  localStorage.setItem(AUTH_HISTORY_STORAGE_KEY, JSON.stringify(next));
  void syncCollectionToCloud('authHistory', next);
}

/**
 * Cloud-ready Customer Auth, Saved Quotes & Owner-Only Activity History service.
 * Strictly isolated from Owner authentication: customer sessions NEVER grant Owner privileges.
 */
export const authService = {
  signUp(input: CustomerSignUpInput): {
    ok: boolean;
    error?: string;
    customer?: CustomerPublicProfile;
  } {
    const fullName = input.fullName.trim();
    const mobile = input.mobile.trim();
    const identifier = input.identifier.trim().toLowerCase();
    const password = input.password;
    const address = input.address?.trim();

    if (!fullName || !mobile || !identifier || !password) {
      return { ok: false, error: 'Please fill in all required fields.' };
    }
    if (password.length < 4) {
      return {
        ok: false,
        error: 'Password must be at least 4 characters long.',
      };
    }

    const customers = getAllCustomersRaw();
    const duplicate = customers.find(
      (c) =>
        c.identifier.toLowerCase() === identifier ||
        c.mobile.replace(/\D/g, '') === mobile.replace(/\D/g, '')
    );
    if (duplicate) {
      return {
        ok: false,
        error:
          'An account with this Email/Username or Mobile Number already exists.',
      };
    }

    const newCustomer: Customer = {
      id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fullName,
      mobile,
      identifier,
      passwordHash: btoa(unescape(encodeURIComponent(password))),
      address: address || undefined,
      joinedAt: new Date().toISOString(),
      loginCount: 1,
      role: 'customer',
    };

    saveAllCustomersRaw([newCustomer, ...customers]);
    recordAuthActivity('SIGN_UP', newCustomer);

    const profile = toPublicProfile(newCustomer);
    localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(profile));
    return { ok: true, customer: profile };
  },

  login(
    identifierOrMobile: string,
    password: string
  ): { ok: boolean; error?: string; customer?: CustomerPublicProfile } {
    const query = identifierOrMobile.trim().toLowerCase();
    const queryDigits = identifierOrMobile.replace(/\D/g, '');
    if (!query || !password) {
      return { ok: false, error: 'Enter your Email/Username/Mobile and password.' };
    }

    const encoded = btoa(unescape(encodeURIComponent(password)));
    const customers = getAllCustomersRaw();
    const matchIndex = customers.findIndex(
      (c) =>
        (c.identifier.toLowerCase() === query ||
          (queryDigits.length >= 6 &&
            c.mobile.replace(/\D/g, '') === queryDigits)) &&
        c.passwordHash === encoded
    );

    if (matchIndex === -1) {
      return { ok: false, error: 'Invalid credentials. Please try again.' };
    }

    const updatedCustomer: Customer = {
      ...customers[matchIndex],
      loginCount: (customers[matchIndex].loginCount ?? 1) + 1,
    };
    const updatedList = [...customers];
    updatedList[matchIndex] = updatedCustomer;
    saveAllCustomersRaw(updatedList);
    recordAuthActivity('LOGIN', updatedCustomer);

    const profile = toPublicProfile(updatedCustomer);
    localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(profile));
    return { ok: true, customer: profile };
  },

  logout(): void {
    localStorage.removeItem(CUSTOMER_SESSION_KEY);
  },

  getCurrentCustomer(): CustomerPublicProfile | null {
    try {
      const raw = localStorage.getItem(CUSTOMER_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CustomerPublicProfile;
      return parsed && parsed.role === 'customer' ? parsed : null;
    } catch {
      return null;
    }
  },

  // --- Customer Saved Quotes ---
  getSavedQuotes(customerId: string): SavedQuote[] {
    return getAllQuotesRaw().filter((q) => q.customerId === customerId);
  },

  saveQuote(customerId: string, items: EstimateItem[]): SavedQuote[] {
    const activeCustomer = this.getCurrentCustomer();
    if (!activeCustomer || activeCustomer.id !== customerId) {
      throw new Error('Unauthorized: Please log in as a customer to save quotes.');
    }
    const totalAmount = items.reduce(
      (sum, item) => sum + item.product.rate * item.quantity,
      0
    );
    const newQuote: SavedQuote = {
      id: `quote-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customerId,
      createdAt: new Date().toISOString(),
      items,
      totalAmount,
    };
    const all = [newQuote, ...getAllQuotesRaw()];
    saveAllQuotesRaw(all);
    return all.filter((q) => q.customerId === customerId);
  },

  deleteQuote(customerId: string, quoteId: string): SavedQuote[] {
    const activeCustomer = this.getCurrentCustomer();
    if (!activeCustomer || activeCustomer.id !== customerId) {
      throw new Error('Unauthorized: Please log in as a customer.');
    }
    const all = getAllQuotesRaw().filter(
      (q) => !(q.id === quoteId && q.customerId === customerId)
    );
    saveAllQuotesRaw(all);
    return all.filter((q) => q.customerId === customerId);
  },

  // --- Owner-Only Visibility (Strictly Protected) ---
  getRegisteredCustomersForOwner(): CustomerPublicProfile[] {
    assertOwnerSession();
    return getAllCustomersRaw().map(toPublicProfile);
  },

  getAuthHistoryForOwner(): AuthActivityLog[] {
    assertOwnerSession();
    return getAllAuthHistoryRaw();
  },

  exportAuthHistoryCSV(): string {
    assertOwnerSession();
    const rows = getAllAuthHistoryRaw();
    const header = [
      'Event Type',
      'Customer Name',
      'Mobile Number',
      'Email / Username',
      'Delivery Address',
      'Date & Time (IST)',
      'Total Logins',
    ];
    const escapeCell = (val: string | number | undefined) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const lines = [
      header.map(escapeCell).join(','),
      ...rows.map((r) =>
        [
          r.eventType === 'SIGN_UP' ? 'SIGN UP' : 'LOGIN',
          r.fullName,
          r.mobile,
          r.identifier,
          r.address || '',
          r.formattedTime,
          r.loginCount,
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];
    return lines.join('\n');
  },
};
