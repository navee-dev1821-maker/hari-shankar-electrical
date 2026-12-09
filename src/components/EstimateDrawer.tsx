import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ShoppingBag,
  BookmarkPlus,
  CheckCircle2,
  User,
  Printer,
  BadgePercent,
} from 'lucide-react';
import type { EstimateItem, Language, StoreSettings } from '../types';
import type { CustomerPublicProfile } from '../services/authService';
import { formatINR } from '../services/productService';
import { UI_STRINGS } from '../i18n/translations';

interface EstimateDrawerProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  items: EstimateItem[];
  storeSettings: StoreSettings;
  currentCustomer: CustomerPublicProfile | null;
  language: Language;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearAll: () => void;
  onSaveQuote: () => void;
  onRequireLogin: () => void;
  onOpenQuotation: (name: string, phone: string) => void;
  onSubmitBulkInquiry: (name: string, phone: string) => void;
}

export const EstimateDrawer: React.FC<EstimateDrawerProps> = ({
  isOpen,
  onOpen,
  onClose,
  items,
  storeSettings,
  currentCustomer,
  language,
  onUpdateQuantity,
  onRemoveItem,
  onClearAll,
  onSaveQuote,
  onRequireLogin,
  onOpenQuotation,
  onSubmitBulkInquiry,
}) => {
  const t = UI_STRINGS[language];
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [quoteSavedToast, setQuoteSavedToast] = useState(false);
  const [bulkSentToast, setBulkSentToast] = useState(false);

  useEffect(() => {
    if (currentCustomer) {
      setCustomerName(currentCustomer.fullName);
      setCustomerPhone(currentCustomer.mobile);
    }
  }, [currentCustomer]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.rate * item.quantity,
    0
  );
  const isBulkEligible = totalCount >= 10;

  const formattedTotalDecimal = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(totalAmount);

  const buildWhatsAppUrl = () => {
    const lines = [
      `*ESTIMATE / ORDER ENQUIRY*`,
      `*${storeSettings.shopName}*`,
      `----------------------------`,
      ...items.map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} (${item.product.brand}) — ${
            item.quantity
          } ${item.product.unit} x ₹${formatINR(item.product.rate)} = ₹${formatINR(
            item.product.rate * item.quantity
          )}`
      ),
      `----------------------------`,
      `*Estimated Total: ₹${formatINR(totalAmount)}*`,
    ];

    if (isBulkEligible) {
      lines.push(`*Note: Bulk Order (${totalCount} units) — Requesting Contractor Discount*`);
    }
    if (customerName.trim()) lines.push(`Customer: ${customerName.trim()}`);
    if (customerPhone.trim()) lines.push(`Phone: ${customerPhone.trim()}`);
    if (currentCustomer?.address) {
      lines.push(`Delivery Address: ${currentCustomer.address}`);
    }
    lines.push(`Please confirm availability and final wholesale/retail bill.`);

    return `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  };

  const handleSaveQuoteClick = () => {
    if (!currentCustomer) {
      onRequireLogin();
      return;
    }
    onSaveQuote();
    setQuoteSavedToast(true);
    setTimeout(() => setQuoteSavedToast(false), 2200);
  };

  const handleBulkRequest = () => {
    onSubmitBulkInquiry(customerName, customerPhone);
    setBulkSentToast(true);
    setTimeout(() => setBulkSentToast(false), 2600);
  };

  return (
    <>
      {/* Floating Bottom-Right Estimate Button */}
      <button
        type="button"
        onClick={onOpen}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-full shadow-2xl border-2 border-amber-400 transition-transform hover:scale-105 cursor-pointer print:hidden"
      >
        <span className="bg-amber-500 text-slate-950 p-1.5 rounded-full">
          <ClipboardList className="w-4 h-4" />
        </span>
        <span className="text-xs sm:text-sm font-extrabold tracking-tight">
          {t.estimateList} ({totalCount} {totalCount === 1 ? t.item : t.items}) | ₹
          {formattedTotalDecimal}
        </span>
      </button>

      {/* Slide-Over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs print:hidden">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-base font-extrabold">{t.estimateList}</h3>
                  <p className="text-[11px] text-slate-300">
                    {totalCount} {totalCount === 1 ? t.item : t.items} • Instant WhatsApp &amp; PDF Quote
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bulk Order Eligible Banner */}
            {isBulkEligible && (
              <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <BadgePercent className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Bulk Order Eligible ({totalCount} units)!</span>
                </div>
                <button
                  type="button"
                  onClick={handleBulkRequest}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                >
                  {bulkSentToast
                    ? 'Discount Requested!'
                    : 'Request Contractor Bulk Discount'}
                </button>
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 rounded-full bg-slate-200/70 flex items-center justify-center mb-3 text-slate-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Your estimate list is empty
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Click &ldquo;Add to Estimate&rdquo; on any product card to build your material list, print a GST quotation, or send it directly to WhatsApp.
                  </p>
                </div>
              ) : (
                items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3 shadow-2xs"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-14 h-14 object-contain bg-white rounded-lg border border-slate-100 p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        {product.brand}
                      </p>
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                        ₹{formatINR(product.rate)}{' '}
                        <span className="font-normal text-slate-500">
                          / {product.unit}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          className="p-1 rounded hover:bg-white text-slate-700 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          className="p-1 rounded hover:bg-white text-slate-700 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-emerald-700">
                          ₹{formatINR(product.rate * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer / Checkout */}
            {items.length > 0 && (
              <div className="border-t border-slate-200 bg-white p-4 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Name (optional)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-sm font-bold text-slate-600">
                    Estimated Total
                  </span>
                  <span className="text-xl font-extrabold text-slate-950">
                    ₹{formattedTotalDecimal}
                  </span>
                </div>

                {/* Save Quote & Printable Quotation Row */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSaveQuoteClick}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold transition cursor-pointer"
                  >
                    {quoteSavedToast ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Quote Saved!</span>
                      </>
                    ) : currentCustomer ? (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5 text-amber-700" />
                        <span>Save Quote</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3.5 h-3.5 text-amber-700" />
                        <span>Login to Save</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenQuotation(customerName, customerPhone)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold transition cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{t.downloadPrintQuote}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="px-3 py-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Clear
                  </button>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t.sendEstimateWhatsApp}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
