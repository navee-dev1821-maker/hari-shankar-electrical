import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  Search,
  MessageCircle,
  ClipboardList,
  Lock,
  ShieldCheck,
  Plus,
  X,
  FileSpreadsheet,
  PhoneCall,
  User,
  ChevronDown,
  LogOut,
  BookmarkCheck,
  Calculator,
} from 'lucide-react';
import type { Category, Language, ProductCategory, StoreSettings } from '../types';
import type { CustomerPublicProfile } from '../services/authService';
import { getCategoryLabel, UI_STRINGS } from '../i18n/translations';

interface HeaderProps {
  storeSettings: StoreSettings;
  categories: ProductCategory[];
  language: Language;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: Category;
  onSelectCategory: (cat: Category) => void;
  estimateItemCount: number;
  onOpenEstimate: () => void;
  currentCustomer: CustomerPublicProfile | null;
  savedQuotesCount: number;
  onCustomerAuthClick: () => void;
  onOpenSavedQuotes: () => void;
  onCustomerLogout: () => void;
  isOwnerMode: boolean;
  onOwnerLoginClick: () => void;
  onOwnerLogout: () => void;
  onAddNewProductClick: () => void;
  onOpenRateSheet: () => void;
  onOpenCalculator: () => void;
  onOpenContact: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  storeSettings,
  categories,
  language,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  estimateItemCount,
  onOpenEstimate,
  currentCustomer,
  savedQuotesCount,
  onCustomerAuthClick,
  onOpenSavedQuotes,
  onCustomerLogout,
  isOwnerMode,
  onOwnerLoginClick,
  onOwnerLogout,
  onAddNewProductClick,
  onOpenRateSheet,
  onOpenCalculator,
  onOpenContact,
}) => {
  const t = UI_STRINGS[language];
  const navCategories: Category[] = ['All Categories', ...categories];
  const [customerMenuOpen, setCustomerMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setCustomerMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const firstName = currentCustomer
    ? currentCustomer.fullName.split(/\s+/)[0]
    : '';

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md print:hidden">
      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4">
          {/* Left: Logo + Store Title */}
          <div
            onClick={() => onSelectCategory('All Categories')}
            className="flex items-center gap-3 cursor-pointer shrink-0"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-inner shrink-0">
              <Zap className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-tight text-white">
                {storeSettings.shopName}
              </h1>
              <p className="text-[11px] sm:text-xs text-amber-300/95 font-medium">
                {storeSettings.tagline}
              </p>
            </div>
          </div>

          {/* Center: Search Bar */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-white text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={`https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${storeSettings.shopName}, I would like to place an enquiry.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-semibold transition shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {t.whatsappOrder}: {storeSettings.phoneDisplay}
              </span>
            </a>

            <button
              type="button"
              onClick={onOpenEstimate}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
            >
              <ClipboardList className="w-4 h-4 text-amber-400" />
              <span>
                {t.quickQuote} ({estimateItemCount} {t.items})
              </span>
            </button>

            {/* Customer Auth Button / Dropdown */}
            {!currentCustomer ? (
              <button
                type="button"
                onClick={onCustomerAuthClick}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>{t.customerLoginBtn}</span>
              </button>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setCustomerMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white px-3 py-2 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>
                    {t.hi}, {firstName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {customerMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 py-1.5 z-40 text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="font-bold text-slate-900 truncate">
                        {currentCustomer.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {currentCustomer.mobile}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerMenuOpen(false);
                        onOpenSavedQuotes();
                      }}
                      className="w-full px-3.5 py-2 text-left font-semibold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" />
                        {t.mySavedQuotes}
                      </span>
                      <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                        {savedQuotesCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerMenuOpen(false);
                        onCustomerLogout();
                      }}
                      className="w-full px-3.5 py-2 text-left font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {t.logout}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Owner Login / Active Controls */}
            {!isOwnerMode ? (
              <button
                type="button"
                onClick={onOwnerLoginClick}
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-2 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{t.ownerLoginBtn}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOwnerLogout}
                  title="Click to exit Owner Mode"
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.ownerActiveBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onAddNewProductClick}
                  className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-2 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addNewProductBtn}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Nav Bar */}
      <nav className="bg-slate-800/95 border-t border-slate-700/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-1 overflow-x-auto py-1.5 text-xs sm:text-[13px] font-medium">
          {navCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1.5 rounded-md whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-200 hover:bg-slate-700/80 hover:text-white'
                }`}
              >
                {getCategoryLabel(language, cat)}
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-700 mx-1 shrink-0" />

          <button
            type="button"
            onClick={onOpenCalculator}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md whitespace-nowrap text-emerald-300 hover:bg-slate-700/80 hover:text-emerald-200 transition cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            {t.wiringCalculator}
          </button>

          <button
            type="button"
            onClick={onOpenRateSheet}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md whitespace-nowrap text-amber-300 hover:bg-slate-700/80 hover:text-amber-200 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {t.dailyRateSheet}
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md whitespace-nowrap text-slate-200 hover:bg-slate-700/80 hover:text-white transition cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            {t.contactUs}
          </button>
        </div>
      </nav>
    </header>
  );
};
