import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Sliders,
  Plus,
  Upload,
  CheckCircle2,
  RotateCcw,
  Link as LinkIcon,
  Flame,
  Store,
  Save,
  Users,
  History,
  BadgePercent,
  TrendingUp,
  MessageCircle,
  Download,
  Search,
  Check,
  Trash2,
  FolderCog,
  Pencil,
  X,
} from 'lucide-react';
import type {
  AuthActivityLog,
  BulkInquiry,
  CopperWireRates,
  Product,
  ProductCategory,
  RateHistoryEntry,
  StoreSettings,
} from '../types';
import type { CustomerPublicProfile } from '../services/authService';
import { formatINR } from '../services/productService';

type OwnerTab =
  | 'none'
  | 'customer_history'
  | 'customers'
  | 'bulk_inquiries'
  | 'rate_history'
  | 'store_settings';

interface OwnerManagementPanelProps {
  copperRates: CopperWireRates;
  storeSettings: StoreSettings;
  products: Product[];
  categories: ProductCategory[];
  registeredCustomers: CustomerPublicProfile[];
  authHistory: AuthActivityLog[];
  bulkInquiries: BulkInquiry[];
  rateHistory: RateHistoryEntry[];
  onUpdateCopperRates: (rates: Omit<CopperWireRates, 'updatedAt'>) => void;
  onUpdateStoreSettings: (settings: StoreSettings) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
  onResetDefaults: () => void;
  onExportAuthHistoryCSV: () => void;
  onMarkBulkReviewed: (id: string) => void;
  onDeleteBulkInquiry: (id: string) => void;
  focusAddSignal: number;
}

export const OwnerManagementPanel: React.FC<OwnerManagementPanelProps> = ({
  copperRates,
  storeSettings,
  products,
  categories,
  registeredCustomers,
  authHistory,
  bulkInquiries,
  rateHistory,
  onUpdateCopperRates,
  onUpdateStoreSettings,
  onAddProduct,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onResetDefaults,
  onExportAuthHistoryCSV,
  onMarkBulkReviewed,
  onDeleteBulkInquiry,
  focusAddSignal,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<OwnerTab>('none');

  // Customer History filters
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'SIGN_UP' | 'LOGIN'>('ALL');
  const [historySearch, setHistorySearch] = useState('');

  // Live Copper Rate state
  const [sq10, setSq10] = useState(String(copperRates.sqmm1_0));
  const [sq15, setSq15] = useState(String(copperRates.sqmm1_5));
  const [sq25, setSq25] = useState(String(copperRates.sqmm2_5));
  const [rateSavedToast, setRateSavedToast] = useState(false);

  // Store Settings state
  const [shopName, setShopName] = useState(storeSettings.shopName);
  const [tagline, setTagline] = useState(storeSettings.tagline);
  const [address, setAddress] = useState(storeSettings.address);
  const [phoneDisplay, setPhoneDisplay] = useState(storeSettings.phoneDisplay);
  const [whatsappNumber, setWhatsappNumber] = useState(
    storeSettings.whatsappNumber
  );
  const [hours, setHours] = useState(storeSettings.hours);
  const [ownerPin, setOwnerPin] = useState(storeSettings.ownerPin);
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);

  // Quick Add New Product state
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>(
    categories[0] || 'Wires & Cables'
  );
  const [rate, setRate] = useState('');
  const [mrp, setMrp] = useState('');
  const [unit, setUnit] = useState('coil');
  const [imageUrl, setImageUrl] = useState('');
  const [addedToast, setAddedToast] = useState(false);

  // Category Manager state (Owner Mode Only)
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [renamingCat, setRenamingCat] = useState<string | null>(null);
  const [renameCatValue, setRenameCatValue] = useState('');

  useEffect(() => {
    setSq10(String(copperRates.sqmm1_0));
    setSq15(String(copperRates.sqmm1_5));
    setSq25(String(copperRates.sqmm2_5));
  }, [copperRates]);

  useEffect(() => {
    setShopName(storeSettings.shopName);
    setTagline(storeSettings.tagline);
    setAddress(storeSettings.address);
    setPhoneDisplay(storeSettings.phoneDisplay);
    setWhatsappNumber(storeSettings.whatsappNumber);
    setHours(storeSettings.hours);
    setOwnerPin(storeSettings.ownerPin);
  }, [storeSettings]);

  useEffect(() => {
    if (focusAddSignal > 0) {
      nameInputRef.current?.focus();
      nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusAddSignal]);

  // Customer History Metrics & Filtered List
  const historyStats = useMemo(() => {
    const todayKey = new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
    });
    const signUpsToday = authHistory.filter(
      (h) =>
        h.eventType === 'SIGN_UP' &&
        new Date(h.timestamp).toLocaleDateString('en-IN', {
          timeZone: 'Asia/Kolkata',
        }) === todayKey
    ).length;
    const totalLogins = authHistory.filter((h) => h.eventType === 'LOGIN').length;
    return {
      totalCustomers: registeredCustomers.length,
      signUpsToday,
      totalLogins,
    };
  }, [authHistory, registeredCustomers]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return authHistory.filter((entry) => {
      const matchesType =
        historyFilter === 'ALL' || entry.eventType === historyFilter;
      const matchesSearch =
        !q ||
        entry.fullName.toLowerCase().includes(q) ||
        entry.mobile.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [authHistory, historyFilter, historySearch]);

  const toggleTab = (tab: OwnerTab) => {
    setActiveTab((prev) => (prev === tab ? 'none' : tab));
  };

  const buildWhatsAppBroadcastUrl = () => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const topProducts = products.slice(0, 8);
    const lines = [
      `*TODAY'S LIVE RATE SHEET (${today})*`,
      `*${storeSettings.shopName}*`,
      `${storeSettings.tagline}`,
      `----------------------------`,
      `*LIVE COPPER WIRE COIL RATES:*`,
      `• 1.0 sqmm: ₹${formatINR(copperRates.sqmm1_0)}/coil`,
      `• 1.5 sqmm: ₹${formatINR(copperRates.sqmm1_5)}/coil`,
      `• 2.5 sqmm: ₹${formatINR(copperRates.sqmm2_5)}/coil`,
      `----------------------------`,
      `*KEY PRODUCT RATES:*`,
      ...topProducts.map(
        (p) => `• ${p.name}: ₹${formatINR(p.rate)} / ${p.unit}`
      ),
      `----------------------------`,
      `Call / WhatsApp: ${storeSettings.phoneDisplay}`,
      `${storeSettings.address}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSaveCopperRates = (e: React.FormEvent) => {
    e.preventDefault();
    const r1 = Number(sq10);
    const r15 = Number(sq15);
    const r25 = Number(sq25);
    if (r1 > 0 && r15 > 0 && r25 > 0) {
      onUpdateCopperRates({ sqmm1_0: r1, sqmm1_5: r15, sqmm2_5: r25 });
      setRateSavedToast(true);
      setTimeout(() => setRateSavedToast(false), 2000);
    }
  };

  const handleSaveStoreSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !address.trim() || !phoneDisplay.trim() || !ownerPin.trim()) {
      return;
    }
    onUpdateStoreSettings({
      shopName: shopName.trim(),
      tagline: tagline.trim(),
      address: address.trim(),
      phoneDisplay: phoneDisplay.trim(),
      whatsappNumber: whatsappNumber.trim(),
      hours: hours.trim(),
      ownerPin: ownerPin.trim(),
    });
    setSettingsSavedToast(true);
    setTimeout(() => setSettingsSavedToast(false), 2200);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRate = Number(rate);
    if (!name.trim() || !brand.trim() || !parsedRate || parsedRate <= 0) return;

    const parsedMrp = Number(mrp) > parsedRate ? Number(mrp) : Math.round(parsedRate * 1.2);
    const fallbackImg =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#ffffff"/><rect x="80" y="80" width="240" height="240" rx="24" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="4"/><text x="200" y="195" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#334155">${brand
          .trim()
          .slice(0, 14)}</text><text x="200" y="228" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#64748b">${category}</text></svg>`
      );

    onAddProduct({
      name: name.trim(),
      brand: brand.trim(),
      category,
      rate: parsedRate,
      mrp: parsedMrp,
      unit: unit.trim() || 'piece',
      inStock: true,
      imageUrl: imageUrl.trim() || fallbackImg,
    });

    setName('');
    setBrand('');
    setRate('');
    setMrp('');
    setUnit('coil');
    setImageUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  const pendingBulkCount = bulkInquiries.filter((b) => b.status === 'Pending').length;

  return (
    <section className="bg-emerald-950 text-white border-b-4 border-emerald-500 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-4">
        {/* Top Bar Title + Owner Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500 text-slate-950">
              <Sliders className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-wide text-emerald-300">
                OWNER MANAGEMENT PANEL • Live Rate Controller
              </h2>
              <p className="text-[11px] text-emerald-100/80">
                Authenticated Owner Session Active — all updates persist in localStorage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <a
              href={buildWhatsAppBroadcastUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Share Today&apos;s Rate Sheet on WhatsApp
            </a>

            <button
              type="button"
              onClick={() => toggleTab('customer_history')}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'customer_history'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-sky-800 hover:bg-sky-700 text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Customer History ({authHistory.length})
            </button>

            <button
              type="button"
              onClick={() => toggleTab('customers')}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'customers'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Registered Customers ({registeredCustomers.length})
            </button>

            <button
              type="button"
              onClick={() => toggleTab('bulk_inquiries')}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'bulk_inquiries'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300'
              }`}
            >
              <BadgePercent className="w-3.5 h-3.5" />
              Bulk Inquiries ({pendingBulkCount > 0 ? `${pendingBulkCount} New` : bulkInquiries.length})
            </button>

            <button
              type="button"
              onClick={() => toggleTab('rate_history')}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'rate_history'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Rate History ({rateHistory.length})
            </button>

            <button
              type="button"
              onClick={() => toggleTab('store_settings')}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'store_settings'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              Store Settings
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset catalog to the 8 default products?')) {
                  onResetDefaults();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white bg-emerald-900/70 hover:bg-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-700/70 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>
          </div>
        </div>

        {/* TAB 1: Customer Login & Sign Up History (Owner-Only) */}
        {activeTab === 'customer_history' && (
          <div className="bg-slate-900/95 border border-sky-400/50 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-300">
                <History className="w-4 h-4" />
                <span>Customer Login &amp; Sign Up History (Owner-Only)</span>
              </div>
              <button
                type="button"
                onClick={onExportAuthHistoryCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  Total Registered Customers
                </span>
                <span className="text-xl font-extrabold text-white">
                  {historyStats.totalCustomers}
                </span>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  New Sign Ups Today
                </span>
                <span className="text-xl font-extrabold text-emerald-400">
                  {historyStats.signUpsToday}
                </span>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  Total Customer Logins
                </span>
                <span className="text-xl font-extrabold text-sky-400">
                  {historyStats.totalLogins}
                </span>
              </div>
            </div>

            {/* Filter Pills & Search */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                {(
                  [
                    { key: 'ALL', label: 'All Activity' },
                    { key: 'SIGN_UP', label: 'Sign Ups Only' },
                    { key: 'LOGIN', label: 'Logins Only' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setHistoryFilter(f.key)}
                    className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                      historyFilter === f.key
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search by name or mobile..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>

            {/* History Table */}
            {filteredHistory.length === 0 ? (
              <p className="text-xs text-slate-300 py-5 text-center bg-slate-950/50 rounded-lg border border-slate-800">
                No customer login or sign-up activity matching your filter.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-700 max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800 text-slate-300 font-bold uppercase text-[11px] sticky top-0">
                    <tr>
                      <th className="px-3 py-2">Customer Name</th>
                      <th className="px-3 py-2">Mobile Number</th>
                      <th className="px-3 py-2">Action</th>
                      <th className="px-3 py-2">Date &amp; Time (IST)</th>
                      <th className="px-3 py-2 text-center">Total Logins</th>
                      <th className="px-3 py-2 text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/40 text-slate-200">
                    {filteredHistory.map((h) => {
                      const waDigits = h.mobile.replace(/\D/g, '');
                      const waUrl = `https://wa.me/${
                        waDigits.length === 10 ? `91${waDigits}` : waDigits
                      }?text=${encodeURIComponent(
                        `Hello ${h.fullName}, thank you for visiting ${storeSettings.shopName}! Let us know if you need any electrical or hardware materials.`
                      )}`;
                      return (
                        <tr key={h.id} className="hover:bg-slate-800/50">
                          <td className="px-3 py-2">
                            <p className="font-bold text-white">{h.fullName}</p>
                            <p className="text-[10px] text-slate-400">
                              {h.identifier}
                            </p>
                          </td>
                          <td className="px-3 py-2 font-semibold text-emerald-300">
                            {h.mobile}
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                h.eventType === 'SIGN_UP'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                              }`}
                            >
                              {h.eventType === 'SIGN_UP' ? 'SIGN UP' : 'LOGIN'}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-slate-300">
                            {h.formattedTime}
                          </td>
                          <td className="px-3 py-2 text-center font-bold text-amber-300">
                            {h.loginCount}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                            >
                              <MessageCircle className="w-3 h-3" />
                              WhatsApp Customer
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Registered Customers */}
        {activeTab === 'customers' && (
          <div className="bg-slate-900/90 border border-sky-400/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-300">
                <Users className="w-4 h-4" />
                <span>Registered Customers ({registeredCustomers.length})</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Owner-Only Directory
              </span>
            </div>

            {registeredCustomers.length === 0 ? (
              <p className="text-xs text-slate-300 py-4 text-center bg-slate-950/50 rounded-lg border border-slate-800">
                No customers have signed up yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-700">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800 text-slate-300 font-bold uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2">Full Name</th>
                      <th className="px-3 py-2">Mobile</th>
                      <th className="px-3 py-2">Email / Username</th>
                      <th className="px-3 py-2">Address</th>
                      <th className="px-3 py-2">Joined Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/40 text-slate-200">
                    {registeredCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/50">
                        <td className="px-3 py-2 font-bold text-white">
                          {c.fullName}
                        </td>
                        <td className="px-3 py-2 font-semibold text-emerald-300">
                          {c.mobile}
                        </td>
                        <td className="px-3 py-2 text-slate-300">{c.identifier}</td>
                        <td className="px-3 py-2 text-slate-400">
                          {c.address || '—'}
                        </td>
                        <td className="px-3 py-2 text-slate-400">
                          {new Date(c.joinedAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Contractor Bulk Inquiries */}
        {activeTab === 'bulk_inquiries' && (
          <div className="bg-slate-900/90 border border-amber-400/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <BadgePercent className="w-4 h-4" />
                <span>Contractor Bulk Inquiries ({bulkInquiries.length})</span>
              </div>
            </div>

            {bulkInquiries.length === 0 ? (
              <p className="text-xs text-slate-300 py-4 text-center bg-slate-950/50 rounded-lg border border-slate-800">
                No contractor bulk discount requests yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {bulkInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          {inq.customerName}
                        </span>
                        <span className="text-emerald-300 font-semibold">
                          ({inq.customerPhone})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            inq.status === 'Pending'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-slate-400 mt-0.5">
                        {inq.totalUnits} total units • Est. ₹
                        {formatINR(inq.totalAmount)} •{' '}
                        {new Date(inq.createdAt).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {inq.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => onMarkBulkReviewed(inq.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Mark Reviewed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteBulkInquiry(inq.id)}
                        className="p-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                        aria-label="Delete bulk inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Rate History */}
        {activeTab === 'rate_history' && (
          <div className="bg-slate-900/90 border border-amber-400/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <TrendingUp className="w-4 h-4" />
              <span>Owner Rate Change History ({rateHistory.length})</span>
            </div>

            {rateHistory.length === 0 ? (
              <p className="text-xs text-slate-300 py-4 text-center bg-slate-950/50 rounded-lg border border-slate-800">
                No product rate changes logged yet. Edit any product rate to track history.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-700 max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800 text-slate-300 font-bold uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2 text-right">Old Rate</th>
                      <th className="px-3 py-2 text-right">New Rate</th>
                      <th className="px-3 py-2 text-right">Changed At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/40 text-slate-200">
                    {rateHistory.map((rh) => (
                      <tr key={rh.id}>
                        <td className="px-3 py-2 font-bold text-white">
                          {rh.productName}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-400 line-through">
                          ₹{formatINR(rh.oldRate)}
                        </td>
                        <td className="px-3 py-2 text-right font-extrabold text-emerald-300">
                          ₹{formatINR(rh.newRate)}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-400">
                          {new Date(rh.timestamp).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Store Settings (Address, Contact & Owner PIN) */}
        {activeTab === 'store_settings' && (
          <form
            onSubmit={handleSaveStoreSettings}
            className="bg-slate-900/90 border border-amber-400/50 rounded-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <Store className="w-4 h-4" />
                <span>Store Settings (Address, Contact &amp; Owner PIN)</span>
              </div>
              {settingsSavedToast && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  Store settings saved &amp; applied!
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Shop Name *
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Tagline / Subtitle *
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Primary Call Number *
                </label>
                <input
                  type="text"
                  value={phoneDisplay}
                  onChange={(e) => setPhoneDisplay(e.target.value)}
                  placeholder="+91 98421 54321"
                  className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  WhatsApp Order Number (with country code) *
                </label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="919842154321"
                  className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Business Hours
                </label>
                <input
                  type="text"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Owner Login PIN / Password *
                </label>
                <input
                  type="text"
                  value={ownerPin}
                  onChange={(e) => setOwnerPin(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  required
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Full Shop Address (displayed in Contact Us &amp; Footer) *
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                    required
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold transition cursor-pointer shrink-0"
                  >
                    <Save className="w-4 h-4" />
                    Save Store Settings
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Live Copper Wire Ticker Editor */}
        <form
          onSubmit={handleSaveCopperRates}
          className="bg-emerald-900/55 border border-emerald-700/60 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Flame className="w-4 h-4 shrink-0" />
            <span>Top Ticker Copper Wire Rates (₹/coil):</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5">
              <span className="text-emerald-100 font-medium">1.0 sqmm:</span>
              <input
                type="number"
                min={1}
                value={sq10}
                onChange={(e) => setSq10(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-md bg-white text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                required
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-emerald-100 font-medium">1.5 sqmm:</span>
              <input
                type="number"
                min={1}
                value={sq15}
                onChange={(e) => setSq15(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-md bg-white text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                required
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-emerald-100 font-medium">2.5 sqmm:</span>
              <input
                type="number"
                min={1}
                value={sq25}
                onChange={(e) => setSq25(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-md bg-white text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                required
              />
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-1.5 rounded-md transition cursor-pointer"
            >
              {rateSavedToast ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Ticker Updated!
                </>
              ) : (
                'Update Live Ticker'
              )}
            </button>
          </div>
        </form>

        {/* Quick Add New Product Bar */}
        <form
          onSubmit={handleAddSubmit}
          className="bg-slate-900/80 border border-emerald-700/60 rounded-xl p-3.5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Quick Add New Product
            </span>
            <div className="flex items-center gap-2">
              {addedToast && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Product added to catalog!
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowCategoryManager((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-[11px] font-bold transition cursor-pointer"
              >
                <FolderCog className="w-3.5 h-3.5" />
                + Manage Categories
              </button>
            </div>
          </div>

          {showCategoryManager && (
            <div className="bg-slate-950/80 border border-amber-400/40 rounded-xl p-3 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-amber-300">
                  Manage Storefront Categories ({categories.length})
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name..."
                    className="px-2.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCategoryName.trim()) return;
                      onAddCategory(newCategoryName.trim());
                      setCategory(newCategoryName.trim());
                      setNewCategoryName('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <div
                    key={cat}
                    className="inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1"
                  >
                    {renamingCat === cat ? (
                      <>
                        <input
                          type="text"
                          value={renameCatValue}
                          onChange={(e) => setRenameCatValue(e.target.value)}
                          className="w-36 px-2 py-0.5 rounded bg-white text-slate-900 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (renameCatValue.trim()) {
                              onRenameCategory(cat, renameCatValue.trim());
                              if (category === cat) setCategory(renameCatValue.trim());
                            }
                            setRenamingCat(null);
                          }}
                          className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
                          title="Save category name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingCat(null)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold text-slate-200">{cat}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingCat(cat);
                            setRenameCatValue(cat);
                          }}
                          className="text-amber-300 hover:text-amber-200 cursor-pointer"
                          title={`Rename ${cat}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        {categories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteCategory(cat)}
                            className="text-rose-400 hover:text-rose-300 cursor-pointer"
                            title={`Delete ${cat}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end">
            <div className="lg:col-span-3">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Product Name *
              </label>
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Havells 2.5 sqmm Wire"
                className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
                required
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Brand *
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Havells"
                className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
                required
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-2.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-1">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Rate (₹) *
              </label>
              <input
                type="number"
                min={1}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="1450"
                className="w-full px-2.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
                required
              />
            </div>

            <div className="lg:col-span-1">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Unit
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="coil"
                className="w-full px-2.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
                required
              />
            </div>

            <div className="lg:col-span-3 flex flex-col gap-1">
              <label className="block text-[11px] font-medium text-slate-300">
                Image (Upload or URL)
              </label>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Paste URL or upload →"
                    className="w-full pl-7 pr-2 py-2 rounded-lg bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload local product image"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shrink-0 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
