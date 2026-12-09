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

const PRODUCTS_STORAGE_KEY = 'hs_products_v1';
const SETTINGS_STORAGE_KEY = 'hs_settings_v1';
const CATEGORIES_STORAGE_KEY = 'hs_categories_v1';
const COPPER_RATES_STORAGE_KEY = 'hs_copper_rates_v1';
const BRANDS_STORAGE_KEY = 'hs_brands_v1';
const RATE_HISTORY_STORAGE_KEY = 'hs_rate_history_v1';
const BULK_INQUIRIES_STORAGE_KEY = 'hs_bulk_inquiries_v1';
const OWNER_SESSION_KEY = 'hs_electrical_owner_session_v1';

/**
 * Migrate legacy keys once if the new key has never been written yet.
 * Never overwrites existing data.
 */
function readWithLegacyFallback(newKey: string, legacyKey?: string): string | null {
  const current = localStorage.getItem(newKey);
  if (current !== null) return current;
  if (legacyKey) {
    const legacy = localStorage.getItem(legacyKey);
    if (legacy !== null) {
      localStorage.setItem(newKey, legacy);
      return legacy;
    }
  }
  return null;
}

function createProductSvg(
  brand: string,
  title: string,
  accent: string,
  badge: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="#ffffff"/>
    <rect x="44" y="44" width="312" height="312" rx="28" fill="#f8fafc" stroke="#e2e8f0" stroke-width="3"/>
    <circle cx="200" cy="155" r="58" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="5"/>
    <text x="200" y="163" text-anchor="middle" font-family="system-ui,sans-serif" font-size="22" font-weight="800" fill="${accent}">${brand.slice(0, 12).toUpperCase()}</text>
    <text x="200" y="252" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#0f172a">${title.slice(0, 26)}</text>
    <rect x="125" y="274" width="150" height="28" rx="14" fill="${accent}" fill-opacity="0.12"/>
    <text x="200" y="293" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="${accent}">${badge.slice(0, 22)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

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

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  'Wires & Cables',
  'Switches & Sockets',
  'LED & Lighting',
  'Fans & Appliances',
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
  'Philips',
  'Legrand',
  'Ashirvad',
  'Taparia',
];

export const DEFAULT_COPPER_RATES: CopperWireRates = {
  sqmm1_0: 1180,
  sqmm1_5: 1540,
  sqmm2_5: 2480,
  updatedAt: new Date().toISOString(),
};

export const INITIAL_PRODUCTS: Product[] = [
  // --- Wires & Cables ---
  {
    id: 'prod-finolex-1-0',
    name: 'Finolex 1.0 sqmm FR Copper Wire',
    brand: 'Finolex',
    category: 'Wires & Cables',
    rate: 1180,
    mrp: 1420,
    unit: 'coil',
    inStock: true,
    imageUrl: createProductSvg('Finolex', '1.0 sqmm FR Copper Wire', '#dc2626', '90m Flame Retardant'),
    sku: 'FIN-FR-10',
  },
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
    id: 'prod-finolex-2-5',
    name: 'Finolex 2.5 sqmm FR Copper Wire',
    brand: 'Finolex',
    category: 'Wires & Cables',
    rate: 2480,
    mrp: 2950,
    unit: 'coil',
    inStock: true,
    imageUrl: createProductSvg('Finolex', '2.5 sqmm FR Copper Wire', '#b91c1c', 'Heavy Duty Power'),
    sku: 'FIN-FR-25',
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
    id: 'prod-havells-4-0',
    name: 'Havells 4.0 sqmm Wire',
    brand: 'Havells',
    category: 'Wires & Cables',
    rate: 3850,
    mrp: 4450,
    unit: 'coil',
    inStock: true,
    imageUrl: createProductSvg('Havells', '4.0 sqmm Lifeline Wire', '#ea580c', 'AC & Submain'),
    sku: 'HAV-FR-40',
  },

  // --- Switches & Sockets ---
  {
    id: 'prod-anchor-roma-6a',
    name: 'Anchor Roma 6A 1-Way Switch',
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
    id: 'prod-anchor-penta-16a',
    name: 'Anchor Penta 16A Power Socket',
    brand: 'Anchor',
    category: 'Switches & Sockets',
    rate: 145,
    mrp: 180,
    unit: 'piece',
    inStock: true,
    imageUrl: createProductSvg('Anchor', 'Penta 16A Power Socket', '#0f172a', 'Heavy Duty Socket'),
    sku: 'ANC-PN-16A',
  },
  {
    id: 'prod-legrand-myrius-6m',
    name: 'Legrand Myrius 6-Module Plate',
    brand: 'Legrand',
    category: 'Switches & Sockets',
    rate: 260,
    mrp: 325,
    unit: 'piece',
    inStock: true,
    imageUrl: createProductSvg('Legrand', 'Myrius 6-Module Plate', '#0284c7', 'Modular Cover Plate'),
    sku: 'LEG-MY-6M',
  },
  {
    id: 'prod-gm-fan-regulator',
    name: 'GM Modular Fan Regulator',
    brand: 'GM',
    category: 'Switches & Sockets',
    rate: 310,
    mrp: 385,
    unit: 'piece',
    inStock: true,
    imageUrl: createProductSvg('GM', 'Modular Step Regulator', '#334155', '5-Step Hum-Free'),
    sku: 'GM-REG-05',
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

  // --- LED & Lighting ---
  {
    id: 'prod-philips-12w-panel',
    name: 'Philips 12W Slim LED Panel Light',
    brand: 'Philips',
    category: 'LED & Lighting',
    rate: 420,
    mrp: 550,
    unit: 'piece',
    inStock: true,
    imageUrl: createProductSvg('Philips', '12W Slim LED Panel', '#0369a1', 'Cool Daylight 6500K'),
    sku: 'PHL-PNL-12W',
  },
  {
    id: 'prod-crompton-9w-pack4',
    name: 'Crompton 9W LED Bulb (Pack of 4)',
    brand: 'Crompton',
    category: 'LED & Lighting',
    rate: 340,
    mrp: 440,
    unit: 'pack',
    inStock: true,
    imageUrl: createProductSvg('Crompton', '9W LED Bulb (4 Pack)', '#0284c7', 'B22 Base • Value Pack'),
    sku: 'CRM-LED-9W4',
  },
  {
    id: 'prod-syska-20w-tube',
    name: 'Syska 20W LED Tube Light',
    brand: 'Syska',
    category: 'LED & Lighting',
    rate: 265,
    mrp: 350,
    unit: 'piece',
    inStock: true,
    imageUrl: createProductSvg('Syska', '20W LED Batten 4ft', '#2563eb', 'Glare-Free 2000 lm'),
    sku: 'SYS-TUB-20W',
  },
  {
    id: 'prod-havells-50w-flood',
    name: 'Havells 50W Outdoor Flood Light',
    brand: 'Havells',
    category: 'LED & Lighting',
    rate: 1650,
    mrp: 2150,
    unit: 'unit',
    inStock: true,
    imageUrl: createProductSvg('Havells', '50W IP66 Flood Light', '#d97706', 'Waterproof Outdoor'),
    sku: 'HAV-FLD-50W',
  },

  // --- Fans & Appliances ---
  {
    id: 'prod-crompton-aura-1200',
    name: 'Crompton Aura 1200mm Ceiling Fan',
    brand: 'Crompton',
    category: 'Fans & Appliances',
    rate: 2290,
    mrp: 2850,
    unit: 'unit',
    inStock: true,
    imageUrl: `${import.meta.env.BASE_URL}images/crompton-fan.jpg`,
    sku: 'CRM-AUR-12',
  },
  {
    id: 'prod-orient-wall-400',
    name: 'Orient Electric Wall Fan 400mm',
    brand: 'Orient',
    category: 'Fans & Appliances',
    rate: 1950,
    mrp: 2450,
    unit: 'unit',
    inStock: true,
    imageUrl: createProductSvg('Orient', '400mm High-Speed Wall Fan', '#0f766e', 'Oscillating • 3 Speed'),
    sku: 'ORI-WLF-400',
  },
  {
    id: 'prod-havells-exhaust-250',
    name: 'Havells Exhaust Fan 250mm',
    brand: 'Havells',
    category: 'Fans & Appliances',
    rate: 1480,
    mrp: 1890,
    unit: 'unit',
    inStock: true,
    imageUrl: createProductSvg('Havells', '250mm Ventilator Fan', '#0d9488', 'Heavy Duty Kitchen/Bath'),
    sku: 'HAV-EXH-250',
  },

  // --- Pipes & Plumbing ---
  {
    id: 'prod-astral-cpvc-1in',
    name: 'Astral CPVC Pipe 1 Inch (3m)',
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
    id: 'prod-ashirvad-upvc-1-5',
    name: 'Ashirvad UPVC Pipe 1.5 Inch',
    brand: 'Ashirvad',
    category: 'Pipes & Plumbing',
    rate: 410,
    mrp: 495,
    unit: 'length',
    inStock: true,
    imageUrl: createProductSvg('Ashirvad', 'UPVC Pipe 1.5 Inch (3m)', '#0284c7', 'Schedule 40 Cold Water'),
    sku: 'ASH-UPVC-15',
  },
  {
    id: 'prod-astral-fittings-set',
    name: 'Astral CPVC Elbow & Tee Fittings Set',
    brand: 'Astral',
    category: 'Pipes & Plumbing',
    rate: 240,
    mrp: 295,
    unit: 'set',
    inStock: true,
    imageUrl: createProductSvg('Astral', 'CPVC Elbow & Tee Set', '#d97706', '10-Piece Plumbing Kit'),
    sku: 'AST-FIT-10',
  },
  {
    id: 'prod-jaguar-bib-cock',
    name: 'Jaguar Brass Bib Cock Tap',
    brand: 'Jaguar',
    category: 'Pipes & Plumbing',
    rate: 680,
    mrp: 850,
    unit: 'piece',
    inStock: true,
    imageUrl: createProductSvg('Jaguar', 'Chrome Brass Bib Cock', '#475569', 'Heavy Brass Quarter Turn'),
    sku: 'JAG-BIB-01',
  },

  // --- Power Tools & Hardware ---
  {
    id: 'prod-bosch-gsb-13re',
    name: 'Bosch GSB 13 RE 600W Impact Drill',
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
    id: 'prod-taparia-spanner-12',
    name: 'Taparia 12-Piece Spanner Set',
    brand: 'Taparia',
    category: 'Power Tools & Hardware',
    rate: 790,
    mrp: 980,
    unit: 'set',
    inStock: true,
    imageUrl: createProductSvg('Taparia', '12-Pc Chrome Spanner Set', '#1d4ed8', 'Drop-Forged Steel'),
    sku: 'TAP-SPN-12',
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
  {
    id: 'prod-asianpaints-primer-4l',
    name: 'Asian Paints TruCare Primer 4L',
    brand: 'Asian Paints',
    category: 'Power Tools & Hardware',
    rate: 920,
    mrp: 1150,
    unit: 'bucket',
    inStock: true,
    imageUrl: createProductSvg('Asian Paints', 'TruCare Interior Primer 4L', '#9333ea', 'High Opacity Wall Base'),
    sku: 'ASP-PRM-4L',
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
    const raw = readWithLegacyFallback(
      RATE_HISTORY_STORAGE_KEY,
      'hs_electrical_rate_history_v1'
    );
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
 * NEVER overwrites existing localStorage data automatically; only seeds defaults when key is null.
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

  // --- Read Operations (Public / Customer-Safe, NEVER overwrite existing data) ---
  getProducts(): Product[] {
    try {
      const raw = readWithLegacyFallback(
        PRODUCTS_STORAGE_KEY,
        'hs_electrical_products_v1'
      );
      if (raw === null) {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
        return INITIAL_PRODUCTS;
      }
      const parsed = JSON.parse(raw) as Product[];
      return Array.isArray(parsed) ? parsed : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  },

  getCategories(): ProductCategory[] {
    try {
      const raw = readWithLegacyFallback(CATEGORIES_STORAGE_KEY);
      if (raw === null) {
        localStorage.setItem(
          CATEGORIES_STORAGE_KEY,
          JSON.stringify(DEFAULT_CATEGORIES)
        );
        return DEFAULT_CATEGORIES;
      }
      const parsed = JSON.parse(raw) as ProductCategory[];
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  getCopperRates(): CopperWireRates {
    try {
      const raw = readWithLegacyFallback(
        COPPER_RATES_STORAGE_KEY,
        'hs_electrical_copper_rates_v1'
      );
      if (raw === null) {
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
      const raw = readWithLegacyFallback(
        SETTINGS_STORAGE_KEY,
        'hs_electrical_store_settings_v1'
      );
      if (raw === null) {
        localStorage.setItem(
          SETTINGS_STORAGE_KEY,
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
      const raw = readWithLegacyFallback(
        BRANDS_STORAGE_KEY,
        'hs_electrical_brands_v1'
      );
      if (raw === null) {
        localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(FEATURED_BRANDS));
        return FEATURED_BRANDS;
      }
      const parsed = JSON.parse(raw) as string[];
      return Array.isArray(parsed) ? parsed : FEATURED_BRANDS;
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
      const raw = readWithLegacyFallback(
        BULK_INQUIRIES_STORAGE_KEY,
        'hs_electrical_bulk_inquiries_v1'
      );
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
    localStorage.setItem(
      CATEGORIES_STORAGE_KEY,
      JSON.stringify(DEFAULT_CATEGORIES)
    );
    void syncCollectionToCloud('products', INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  // --- Category CRUD (Strictly Owner-Only) ---
  addCategory(categoryName: string): ProductCategory[] {
    assertOwnerSession();
    const trimmed = categoryName.trim();
    if (!trimmed) return this.getCategories();
    const current = this.getCategories();
    if (current.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      return current;
    }
    const next = [...current, trimmed];
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(next));
    void syncCollectionToCloud('categories', next);
    return next;
  },

  renameCategory(
    oldName: string,
    newName: string
  ): { categories: ProductCategory[]; products: Product[] } {
    assertOwnerSession();
    const trimmed = newName.trim();
    const currentCats = this.getCategories();
    const currentProds = this.getProducts();
    if (!trimmed || oldName === trimmed) {
      return { categories: currentCats, products: currentProds };
    }
    const nextCats = currentCats.map((c) => (c === oldName ? trimmed : c));
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(nextCats));
    const nextProds = currentProds.map((p) =>
      p.category === oldName ? { ...p, category: trimmed } : p
    );
    this.saveProducts(nextProds);
    void syncCollectionToCloud('categories', nextCats);
    return { categories: nextCats, products: nextProds };
  },

  deleteCategory(categoryName: string): ProductCategory[] {
    assertOwnerSession();
    const current = this.getCategories();
    if (current.length <= 1) return current;
    const next = current.filter((c) => c !== categoryName);
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(next));
    void syncCollectionToCloud('categories', next);
    return next;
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
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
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
      const raw = readWithLegacyFallback(
        RATE_HISTORY_STORAGE_KEY,
        'hs_electrical_rate_history_v1'
      );
      return raw ? (JSON.parse(raw) as RateHistoryEntry[]) : [];
    } catch {
      return [];
    }
  },

  getBulkInquiriesForOwner(): BulkInquiry[] {
    assertOwnerSession();
    try {
      const raw = readWithLegacyFallback(
        BULK_INQUIRIES_STORAGE_KEY,
        'hs_electrical_bulk_inquiries_v1'
      );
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
