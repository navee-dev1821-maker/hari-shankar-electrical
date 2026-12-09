import React, { useState } from 'react';
import { Flame, Phone, Edit3, Check, X, Languages } from 'lucide-react';
import type { CopperWireRates, Language, StoreSettings } from '../types';
import { formatINR } from '../services/productService';
import { UI_STRINGS } from '../i18n/translations';

interface LiveRateTickerProps {
  rates: CopperWireRates;
  storeSettings: StoreSettings;
  isOwnerMode: boolean;
  language: Language;
  onToggleLanguage: () => void;
  onUpdateRates: (rates: Omit<CopperWireRates, 'updatedAt'>) => void;
}

export const LiveRateTicker: React.FC<LiveRateTickerProps> = ({
  rates,
  storeSettings,
  isOwnerMode,
  language,
  onToggleLanguage,
  onUpdateRates,
}) => {
  const t = UI_STRINGS[language];
  const [isEditing, setIsEditing] = useState(false);
  const [sqmm1_0, setSqmm1_0] = useState(String(rates.sqmm1_0));
  const [sqmm1_5, setSqmm1_5] = useState(String(rates.sqmm1_5));
  const [sqmm2_5, setSqmm2_5] = useState(String(rates.sqmm2_5));

  const openEditor = () => {
    if (!isOwnerMode) return;
    setSqmm1_0(String(rates.sqmm1_0));
    setSqmm1_5(String(rates.sqmm1_5));
    setSqmm2_5(String(rates.sqmm2_5));
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnerMode) return;
    const r1 = Number(sqmm1_0);
    const r15 = Number(sqmm1_5);
    const r25 = Number(sqmm2_5);
    if (r1 > 0 && r15 > 0 && r25 > 0) {
      onUpdateRates({ sqmm1_0: r1, sqmm1_5: r15, sqmm2_5: r25 });
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-[#F59E0B] text-slate-950 border-b border-amber-600/30 print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2">
        {!isEditing || !isOwnerMode ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 bg-slate-950 text-amber-400 px-2 py-0.5 rounded text-[11px] font-bold tracking-wide uppercase shrink-0">
                <Flame className="w-3.5 h-3.5" />
                {t.liveRateBadge}
              </span>
              <p className="leading-snug">
                <span className="font-extrabold">{t.copperRatePrefix}</span>{' '}
                <span>1.0 sqmm: ₹{formatINR(rates.sqmm1_0)}/coil</span>
                <span className="mx-1.5 text-amber-900/60">|</span>
                <span>1.5 sqmm: ₹{formatINR(rates.sqmm1_5)}/coil</span>
                <span className="mx-1.5 text-amber-900/60">|</span>
                <span>2.5 sqmm: ₹{formatINR(rates.sqmm2_5)}/coil</span>
                <span className="mx-1.5 text-amber-900/60">|</span>
                <span className="inline-flex items-center gap-1">
                  {t.liveMarketUpdate} •{' '}
                  <a
                    href={`tel:${storeSettings.phoneDisplay.replace(/\s+/g, '')}`}
                    className="underline decoration-slate-950/40 hover:decoration-slate-950 inline-flex items-center gap-1 font-bold"
                  >
                    <Phone className="w-3 h-3" />
                    {t.callLabel}: {storeSettings.phoneDisplay}
                  </a>
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="inline-flex items-center gap-1 bg-white/90 hover:bg-white text-slate-950 px-2.5 py-1 rounded text-xs font-extrabold border border-amber-700/30 transition cursor-pointer"
                title="Switch English / தமிழ்"
              >
                <Languages className="w-3.5 h-3.5" />
                {language === 'en' ? 'தமிழ் / EN' : 'EN / தமிழ்'}
              </button>

              {isOwnerMode && (
                <button
                  type="button"
                  onClick={openEditor}
                  className="inline-flex items-center gap-1 bg-slate-950 hover:bg-slate-800 text-amber-300 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit Ticker Rates
                </button>
              )}
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-extrabold uppercase tracking-wide">
                Edit Live Copper Rates (₹/coil):
              </span>
              <label className="inline-flex items-center gap-1.5">
                <span>1.0 sqmm:</span>
                <input
                  type="number"
                  min={1}
                  value={sqmm1_0}
                  onChange={(e) => setSqmm1_0(e.target.value)}
                  className="w-20 px-2 py-1 rounded bg-white text-slate-900 border border-amber-700/40 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  required
                />
              </label>
              <label className="inline-flex items-center gap-1.5">
                <span>1.5 sqmm:</span>
                <input
                  type="number"
                  min={1}
                  value={sqmm1_5}
                  onChange={(e) => setSqmm1_5(e.target.value)}
                  className="w-20 px-2 py-1 rounded bg-white text-slate-900 border border-amber-700/40 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  required
                />
              </label>
              <label className="inline-flex items-center gap-1.5">
                <span>2.5 sqmm:</span>
                <input
                  type="number"
                  min={1}
                  value={sqmm2_5}
                  onChange={(e) => setSqmm2_5(e.target.value)}
                  className="w-20 px-2 py-1 rounded bg-white text-slate-900 border border-amber-700/40 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  required
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1 rounded font-semibold transition cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save Rates
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 bg-slate-900/80 hover:bg-slate-900 text-white px-2.5 py-1 rounded font-semibold transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
