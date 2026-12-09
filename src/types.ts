export type Category =
  | 'All Categories'
  | 'Wires & Cables'
  | 'Switches & Sockets'
  | 'LED & Lighting'
  | 'Pipes & Plumbing'
  | 'Power Tools & Hardware';

export type ProductCategory = Exclude<Category, 'All Categories'>;

export type Language = 'en' | 'ta';

export type SortOrder = 'default' | 'price_asc' | 'price_desc';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  rate: number;
  mrp: number;
  unit: string;
  inStock: boolean;
  imageUrl: string;
  sku?: string;
}

export interface CopperWireRates {
  sqmm1_0: number;
  sqmm1_5: number;
  sqmm2_5: number;
  updatedAt: string;
}

export interface StoreSettings {
  shopName: string;
  tagline: string;
  address: string;
  phoneDisplay: string;
  whatsappNumber: string;
  hours: string;
  ownerPin: string;
}

export interface EstimateItem {
  product: Product;
  quantity: number;
}

export interface Customer {
  id: string;
  fullName: string;
  mobile: string;
  identifier: string;
  passwordHash: string;
  address?: string;
  joinedAt: string;
  loginCount: number;
  role: 'customer';
}

export interface AuthActivityLog {
  id: string;
  eventType: 'SIGN_UP' | 'LOGIN';
  customerId: string;
  fullName: string;
  mobile: string;
  identifier: string;
  address?: string;
  timestamp: string;
  formattedTime: string;
  loginCount: number;
}

export interface SavedQuote {
  id: string;
  customerId: string;
  createdAt: string;
  items: EstimateItem[];
  totalAmount: number;
}

export interface BulkInquiry {
  id: string;
  customerName: string;
  customerPhone: string;
  items: EstimateItem[];
  totalUnits: number;
  totalAmount: number;
  createdAt: string;
  status: 'Pending' | 'Reviewed';
}

export interface RateHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  oldRate: number;
  newRate: number;
  timestamp: string;
}
