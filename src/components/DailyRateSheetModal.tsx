import React from 'react';
import { X, FileSpreadsheet, Printer, MessageCircle } from 'lucide-react';
import type { CopperWireRates, Product, StoreSettings } from '../types';
import { formatINR } from '../services/productService';

interface DailyRateSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  copperRates: CopperWireRates;
  storeSettings: StoreSettings;
}

export const DailyRateSheetModal: React.FC<DailyRateSheetModalProps> = ({
  isOpen,
  onClose,
  products,
  copperRates,
  storeSettings,
}) => {
  if (!isOpen) return null;

  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const shareUrl = `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${storeSettings.shopName}, I saw today's (${today}) Daily Rate Sheet and would like to enquire about bulk/wholesale rates.`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold">
                Daily Rate Sheet — {today}
              </h3>
              <p className="text-[11px] text-slate-300">
                {storeSettings.shopName} • {storeSettings.tagline}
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

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-950">
            <span>LIVE COPPER WIRE COIL RATES:</span>
            <div className="flex flex-wrap gap-3">
              <span>1.0 sqmm: ₹{formatINR(copperRates.sqmm1_0)}/coil</span>
              <span>•</span>
              <span>1.5 sqmm: ₹{formatINR(copperRates.sqmm1_5)}/coil</span>
              <span>•</span>
              <span>2.5 sqmm: ₹{formatINR(copperRates.sqmm2_5)}/coil</span>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[11px]">
                <tr>
                  <th className="px-3.5 py-2.5">Product</th>
                  <th className="px-3.5 py-2.5">Brand</th>
                  <th className="px-3.5 py-2.5">Category</th>
                  <th className="px-3.5 py-2.5 text-right">MRP</th>
                  <th className="px-3.5 py-2.5 text-right">Today&apos;s Rate</th>
                  <th className="px-3.5 py-2.5">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-3.5 py-2.5 font-bold text-slate-900">
                      {p.name}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-700">{p.brand}</td>
                    <td className="px-3.5 py-2.5 text-slate-500">{p.category}</td>
                    <td className="px-3.5 py-2.5 text-right text-slate-400 line-through">
                      ₹{formatINR(p.mrp)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-extrabold text-emerald-700">
                      ₹{formatINR(p.rate)}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">/ {p.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-3 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Rate Sheet
          </button>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Enquire Wholesale Rates on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};
