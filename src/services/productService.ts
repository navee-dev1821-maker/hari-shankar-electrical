import type {
  BulkInquiry,
  CopperWireRates,
  EstimateItem,
  Product,
  ProductCategory,
  RateHistoryEntry,
  StoreSettings,
} from '../types';
import { syncCollectionToCloud } from './firebaseConfig';

const PRODUCTS_STORAGE_KEY = 'hs_electrical_products_v1';
const COPPER_RATES_STORAGE_KEY = 'hs_electrical_copper_rates_v1';
const STORE_SETTINGS_STORAGE_KEY = 'hs_electrical_store_settings_v1';
const BRANDS_STORAGE_KEY = 'hs_electrical_brands_v1';
const RATE_HISTORY_STORAGE_KEY = 'hs_electrical_rate_history_v1';
const BULK_INQUIRIES_STORAGE_KEY = 'hs_electrical_bulk_inquiries_v1';
const OWNER_SESSION_KEY = 'hs_electrical_owner_session_v1';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  shopName: 'HARI SHANKAR ELECTRICAL & HARDWARE',
  tagline: 'Kanchipuram • Authorized Dealer • Wholesale & Retail',
  address:
    '42, Gandhi Road, Near Kamakshi Amman Temple, Kanchipuram - 631501, Tamil Nadu',
  phoneDisplay: '+91 98421 54321',
  whatsappNumber: '919842154321',
  hours: 'Mon - Sat: 8:30 AM - 9:00 PM | Sun: 9:30 AM - 2:00 PM',
  ownerPin: 'admin123',
};

export const CATEGORIES: ProductCategory[] = [
  'Wires & Cables',
  'Switches & Sockets',
  'LED & Lighting',
  'Pipes & Plumbing',
  'Power Tools & Hardware',
];

export const FEATURED_BRANDS: string[] = [
  'Finolex',
  'Anchor',
  'Astral',
  'Havells',
  'Bosch',
  'Polycab',
  'Crompton',
  'Godrej',
];

export const DEFAULT_COPPER_RATES: CopperWireRates = {
  sqmm1_0: 1180,
  sqmm1_5: 1540,
  sqmm2_5: 2480,
  updatedAt: new Date().toISOString(),
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-finolex-1-5',
    name: 'Finolex 1.5 sqmm FR Copper Wire',
    brand: 'Finolex',
    category: 'Wires & Cables',
    rate: 1540,
    mrp: 1850,
    unit: 'coil',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/finolex-wire.jpg`,
    sku: 'FIN-FR-15',
  },
  {
    id: 'prod-anchor-roma-6a',
    name: 'Anchor Roma 6A Switch',
    brand: 'Anchor',
    category: 'Switches & Sockets',
    rate: 38,
    mrp: 48,
    unit: 'piece',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/anchor-switch.jpg`,
    sku: 'ANC-RM-6A',
  },
  {
    id: 'prod-astral-cpvc-1in',
    name: 'Astral CPVC Pipe 1 Inch',
    brand: 'Astral',
    category: 'Pipes & Plumbing',
    rate: 320,
    mrp: 390,
    unit: 'length',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/astral-pipe.jpg`,
    sku: 'AST-CPVC-10',
  },
  {
    id: 'prod-havells-mcb-16a',
    name: 'Havells Euro II 16A MCB',
    brand: 'Havells',
    category: 'Switches & Sockets',
    rate: 215,
    mrp: 265,
    unit: 'piece',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/havells-mcb.jpg`,
    sku: 'HAV-E2-16A',
  },
  {
    id: 'prod-bosch-gsb-13re',
    name: 'Bosch GSB 13 RE Drill',
    brand: 'Bosch',
    category: 'Power Tools & Hardware',
    rate: 3450,
    mrp: 4200,
    unit: 'unit',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/bosch-drill.jpg`,
    sku: 'BSH-GSB-13',
  },
  {
    id: 'prod-polycab-3c-2-5',
    name: 'Polycab 3-Core 2.5 sqmm Cable',
    brand: 'Polycab',
    category: 'Wires & Cables',
    rate: 3120,
    mrp: 3650,
    unit: 'coil',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/polycab-cable.jpg`,
    sku: 'PLY-3C-25',
  },
  {
    id: 'prod-crompton-aura-1200',
    name: 'Crompton Aura 1200mm Ceiling Fan',
    brand: 'Crompton',
    category: 'LED & Lighting',
    rate: 2290,
    mrp: 2850,
    unit: 'unit',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/crompton-fan.jpg`,
    sku: 'CRM-AUR-12',
  },
  {
    id: 'prod-godrej-tribolt',
    name: 'Godrej Ultra Tribolt Rim Lock',
    brand: 'Godrej',
    category: 'Power Tools & Hardware',
    rate: 1680,
    mrp: 2100,
    unit: 'unit',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/godrej-lock.jpg`,
    sku: 'GDJ-TRB-01',
  },
];

let ownerSessionActive = false;

export function assertOwnerSession(): void {
  if (!productService.isOwnerAuthenticated()) {
    throw new Error('Unauthorized: Owner authentication required for this action.');
  }
}

export function normalizeWhatsAppDigits(phoneOrDigits: string): string {
  const digits = phoneOrDigits.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || DEFAULT_STORE_SETTINGS.whatsappNumber;
}

function appendRateHistory(
  productId: string,
  productName: string,
  oldRate: number,
  newRate: number
): void {
  if (oldRate === newRate) return;
  try {
    const raw = localStorage.getItem(RATE_HISTORY_STORAGE_KEY);
    const existing: RateHistoryEntry[] = raw ? JSON.parse(raw) : [];
    const entry: RateHistoryEntry = {
      id: `rh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId,
      productName,
      oldRate,
      newRate,
      timestamp: new Date().toISOString(),
    };
    const next = [entry, ...existing].slice(0, 200);
    localStorage.setItem(RATE_HISTORY_STORAGE_KEY, JSON.stringify(next));
    void syncCollectionToCloud('rateHistory', next);
  } catch {
    // Ignore storage issues
  }
}

/**
 * Cloud-ready persistence layer (offline-first localStorage + Firebase Firestore sync hook).
 * All Owner mutation methods strictly enforce an authenticated Owner session.
 */
export const productService = {
  // --- Owner Auth Session ---
  isOwnerAuthenticated(): boolean {
    if (ownerSessionActive) return true;
    try {
      return sessionStorage.getItem(OWNER_SESSION_KEY) === 'authenticated';
    } catch {
      return false;
    }
  },

  authenticateOwner(pin: string): boolean {
    const settings = this.getStoreSettings();
    if (pin.trim() === settings.ownerPin) {
      ownerSessionActive = true;
      try {
        sessionStorage.setItem(OWNER_SESSION_KEY, 'authenticated');
      } catch {
        // Ignore storage restrictions
      }
      return true;
    }
    return false;
  },

  logoutOwner(): void {
    ownerSessionActive = false;
    try {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
  },

  // --- Read Operations (Public / Customer-Safe) ---
  getProducts(): Product[] {
    try {
      const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
        return INITIAL_PRODUCTS;
      }
      const parsed = JSON.parse(raw) as Product[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  },

  async fetchProductsAsync(): Promise<Product[]> {
    return this.getProducts();
  },

  getCopperRates(): CopperWireRates {
    try {
      const raw = localStorage.getItem(COPPER_RATES_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(
          COPPER_RATES_STORAGE_KEY,
          JSON.stringify(DEFAULT_COPPER_RATES)
        );
        return DEFAULT_COPPER_RATES;
      }
      return JSON.parse(raw) as CopperWireRates;
    } catch {
      return DEFAULT_COPPER_RATES;
    }
  },

  getStoreSettings(): StoreSettings {
    try {
      const raw = localStorage.getItem(STORE_SETTINGS_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(
          STORE_SETTINGS_STORAGE_KEY,
          JSON.stringify(DEFAULT_STORE_SETTINGS)
        );
        return DEFAULT_STORE_SETTINGS;
      }
      const parsed = JSON.parse(raw) as Partial<StoreSettings>;
      return {
        ...DEFAULT_STORE_SETTINGS,
        ...parsed,
      };
    } catch {
      return DEFAULT_STORE_SETTINGS;
    }
  },

  getBrands(): string[] {
    try {
      const raw = localStorage.getItem(BRANDS_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(FEATURED_BRANDS));
        return FEATURED_BRANDS;
      }
      const parsed = JSON.parse(raw) as string[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : FEATURED_BRANDS;
    } catch {
      return FEATURED_BRANDS;
    }
  },

  // --- Customer / Contractor Bulk Inquiry Submission ---
  submitBulkInquiry(
    customerName: string,
    customerPhone: string,
    items: EstimateItem[]
  ): BulkInquiry {
    const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
    const totalAmount = items.reduce(
      (sum, i) => sum + i.product.rate * i.quantity,
      0
    );
    const inquiry: BulkInquiry = {
      id: `bulk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customerName: customerName.trim() || 'Walk-in Contractor',
      customerPhone: customerPhone.trim() || 'Not provided',
      items,
      totalUnits,
      totalAmount,
      createdAt: new Date().toISOString(),
      status: 'Pending',
    };

    try {
      const raw = localStorage.getItem(BULK_INQUIRIES_STORAGE_KEY);
      const existing: BulkInquiry[] = raw ? JSON.parse(raw) : [];
      const next = [inquiry, ...existing];
      localStorage.setItem(BULK_INQUIRIES_STORAGE_KEY, JSON.stringify(next));
      void syncCollectionToCloud('bulkInquiries', next);
    } catch {
      // Ignore storage issues
    }
    return inquiry;
  },

  // --- Write / Mutation Operations (Strictly Owner-Only) ---
  saveProducts(products: Product[]): Product[] {
    assertOwnerSession();
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    void syncCollectionToCloud('products', products);
    return products;
  },

  addProduct(input: Omit<Product, 'id'>): Product[] {
    assertOwnerSession();
    const current = this.getProducts();
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    return this.saveProducts([newProduct, ...current]);
  },

  updateProductRate(id: string, newRate: number): Product[] {
    assertOwnerSession();
    const current = this.getProducts();
    const target = current.find((p) => p.id === id);
    if (target && target.rate !== newRate) {
      appendRateHistory(target.id, target.name, target.rate, newRate);
    }
    const updated = current.map((p) => (p.id === id ? { ...p, rate: newRate } : p));
    return this.saveProducts(updated);
  },

  toggleProductStock(id: string): Product[] {
    assertOwnerSession();
    const current = this.getProducts();
    const updated = current.map((p) =>
      p.id === id ? { ...p, inStock: !p.inStock } : p
    );
    return this.saveProducts(updated);
  },

  updateProductImage(id: string, imageUrl: string): Product[] {
    assertOwnerSession();
    const current = this.getProducts();
    const updated = current.map((p) => (p.id === id ? { ...p, imageUrl } : p));
    return this.saveProducts(updated);
  },

  updateProduct(updatedProduct: Product): Product[] {
    assertOwnerSession();
    const current = this.getProducts();
    const target = current.find((p) => p.id === updatedProduct.id);
    if (target && target.rate !== updatedProduct.rate) {
      appendRateHistory(
        target.id,
        updatedProduct.name,
        target.rate,
        updatedProduct.rate
      );
    }
    const updated = current.map((p) =>
      p.id === updatedProduct.id ? updatedProduct : p
    );
    return this.saveProducts(updated);
  },

  deleteProduct(id: string): Product[] {
    assertOwnerSession();
    const current = this.getProducts();
    const updated = current.filter((p) => p.id !== id);
    return this.saveProducts(updated);
  },

  resetToDefaults(): Product[] {
    assertOwnerSession();
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
    void syncCollectionToCloud('products', INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  updateTickerRates(rates: Omit<CopperWireRates, 'updatedAt'>): CopperWireRates {
    assertOwnerSession();
    const next: CopperWireRates = {
      ...rates,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(COPPER_RATES_STORAGE_KEY, JSON.stringify(next));
    void syncCollectionToCloud('copperRates', next);
    return next;
  },

  updateStoreSettings(settings: StoreSettings): StoreSettings {
    assertOwnerSession();
    const normalized: StoreSettings = {
      ...settings,
      shopName: settings.shopName.trim() || DEFAULT_STORE_SETTINGS.shopName,
      tagline: settings.tagline.trim() || DEFAULT_STORE_SETTINGS.tagline,
      address: settings.address.trim() || DEFAULT_STORE_SETTINGS.address,
      phoneDisplay:
        settings.phoneDisplay.trim() || DEFAULT_STORE_SETTINGS.phoneDisplay,
      whatsappNumber: normalizeWhatsAppDigits(
        settings.whatsappNumber || settings.phoneDisplay
      ),
      hours: settings.hours.trim() || DEFAULT_STORE_SETTINGS.hours,
      ownerPin: settings.ownerPin.trim() || DEFAULT_STORE_SETTINGS.ownerPin,
    };
    localStorage.setItem(STORE_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    void syncCollectionToCloud('storeSettings', normalized);
    return normalized;
  },

  addBrand(brandName: string): string[] {
    assertOwnerSession();
    const trimmed = brandName.trim();
    if (!trimmed) return this.getBrands();
    const current = this.getBrands();
    if (current.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
      return current;
    }
    const updated = [...current, trimmed];
    localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(updated));
    void syncCollectionToCloud('brands', updated);
    return updated;
  },

  deleteBrand(brandName: string): string[] {
    assertOwnerSession();
    const current = this.getBrands();
    const updated = current.filter(
      (b) => b.toLowerCase() !== brandName.toLowerCase()
    );
    localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(updated));
    void syncCollectionToCloud('brands', updated);
    return updated;
  },

  // --- Owner-Only Logs & Inquiries ---
  getRateHistoryForOwner(): RateHistoryEntry[] {
    assertOwnerSession();
    try {
      const raw = localStorage.getItem(RATE_HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RateHistoryEntry[]) : [];
    } catch {
      return [];
    }
  },

  getBulkInquiriesForOwner(): BulkInquiry[] {
    assertOwnerSession();
    try {
      const raw = localStorage.getItem(BULK_INQUIRIES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BulkInquiry[]) : [];
    } catch {
      return [];
    }
  },

  markBulkInquiryReviewed(id: string): BulkInquiry[] {
    assertOwnerSession();
    const current = this.getBulkInquiriesForOwner();
    const next: BulkInquiry[] = current.map((b) =>
      b.id === id ? { ...b, status: 'Reviewed' } : b
    );
    localStorage.setItem(BULK_INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    return next;
  },

  deleteBulkInquiry(id: string): BulkInquiry[] {
    assertOwnerSession();
    const current = this.getBulkInquiriesForOwner();
    const next = current.filter((b) => b.id !== id);
    localStorage.setItem(BULK_INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    return next;
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(amount);
}
