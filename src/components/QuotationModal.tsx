import React, { useState, useMemo } from 'react';
import { X, Printer, Zap, FileCheck2 } from 'lucide-react';
import type { EstimateItem, StoreSettings } from '../types';
import { formatINR } from '../services/productService';

interface QuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: EstimateItem[];
  storeSettings: StoreSettings;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
}

export const QuotationModal: React.FC<QuotationModalProps> = ({
  isOpen,
  onClose,
  items,
  storeSettings,
  customerName,
  customerPhone,
  customerAddress,
}) => {
  const [includeGst, setIncludeGst] = useState(false);

  const quoteMeta = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return {
      quoteNumber: `HSQ-${y}${m}${d}-${rand}`,
      dateStr: now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.rate * item.quantity,
    0
  );
  const gstAmount = includeGst ? Math.round(subtotal * 0.18 * 100) / 100 : 0;
  const grandTotal = subtotal + gstAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-6 print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden print:shadow-none print:border-0 print:max-h-none print:rounded-none">
        {/* Toolbar (hidden on print) */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-extrabold">
              Printable Store Quotation
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeGst}
                onChange={(e) => setIncludeGst(e.target.checked)}
                className="w-3.5 h-3.5 accent-amber-400"
              />
              <span>Include 18% GST</span>
            </label>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Letterhead Body */}
        <div
          id="printable-quotation"
          className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-900 bg-white"
        >
          {/* Store Letterhead */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-slate-950">
                  {storeSettings.shopName}
                </h2>
                <p className="text-xs font-semibold text-amber-700">
                  {storeSettings.tagline}
                </p>
                <p className="text-xs text-slate-600 mt-1 max-w-md">
                  {storeSettings.address}
                </p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">
                  Phone / WhatsApp: {storeSettings.phoneDisplay}
                </p>
              </div>
            </div>

            <div className="sm:text-right text-xs space-y-1 bg-slate-50 sm:bg-transparent p-3 sm:p-0 rounded-lg border sm:border-0 border-slate-200">
              <p className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                ESTIMATE QUOTATION
              </p>
              <p className="font-semibold text-slate-700">
                Quote No:{' '}
                <span className="font-extrabold text-slate-950">
                  {quoteMeta.quoteNumber}
                </span>
              </p>
              <p className="font-semibold text-slate-700">
                Date:{' '}
                <span className="font-bold text-slate-950">
                  {quoteMeta.dateStr}
                </span>
              </p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="font-bold text-slate-500 uppercase text-[10px] block">
                Quotation To
              </span>
              <p className="font-extrabold text-slate-900 text-sm">
                {customerName.trim() || 'Valued Customer'}
              </p>
              {customerAddress && (
                <p className="text-slate-600 mt-0.5">{customerAddress}</p>
              )}
            </div>
            <div className="sm:text-right">
              <span className="font-bold text-slate-500 uppercase text-[10px] block">
                Contact Number
              </span>
              <p className="font-bold text-slate-900 text-sm">
                {customerPhone.trim() || '—'}
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-slate-300 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white font-bold uppercase text-[11px]">
                <tr>
                  <th className="px-3 py-2.5 w-10">#</th>
                  <th className="px-3 py-2.5">Item Description</th>
                  <th className="px-3 py-2.5">Brand</th>
                  <th className="px-3 py-2.5 text-center">Qty</th>
                  <th className="px-3 py-2.5 text-right">Rate (₹)</th>
                  <th className="px-3 py-2.5 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map(({ product, quantity }, index) => (
                  <tr key={product.id}>
                    <td className="px-3 py-2.5 text-slate-500 font-semibold">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-slate-900">
                      {product.name}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{product.brand}</td>
                    <td className="px-3 py-2.5 text-center font-semibold">
                      {quantity} {product.unit}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700">
                      ₹{formatINR(product.rate)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-slate-950">
                      ₹{formatINR(product.rate * quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-2 text-xs bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex justify-between text-slate-700 font-semibold">
                <span>Subtotal</span>
                <span>₹{formatINR(subtotal)}</span>
              </div>

              {includeGst && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (9%)</span>
                    <span>₹{formatINR(gstAmount / 2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (9%)</span>
                    <span>₹{formatINR(gstAmount / 2)}</span>
                  </div>
                </>
              )}

              <div className="border-t border-slate-300 pt-2 flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-slate-950">
                  Grand Total
                </span>
                <span className="font-extrabold text-lg text-slate-950">
                  ₹{formatINR(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="border-t border-slate-200 pt-4 text-[11px] text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
            <p>
              * Copper wire &amp; electrical rates are subject to daily market
              fluctuations. Valid for 24 hours.
            </p>
            <p className="font-bold text-slate-700">
              Authorized Signatory — {storeSettings.shopName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
