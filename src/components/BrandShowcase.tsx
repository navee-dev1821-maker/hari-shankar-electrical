import React, { useState } from 'react';
import { Award, X, Plus } from 'lucide-react';
import type { Language } from '../types';
import { UI_STRINGS } from '../i18n/translations';

interface BrandShowcaseProps {
  brands: string[];
  selectedBrand: string | null;
  onSelectBrand: (brand: string | null) => void;
  isOwnerMode: boolean;
  language: Language;
  onAddBrand: (brandName: string) => void;
  onDeleteBrand: (brandName: string) => void;
}

export const BrandShowcase: React.FC<BrandShowcaseProps> = ({
  brands,
  selectedBrand,
  onSelectBrand,
  isOwnerMode,
  language,
  onAddBrand,
  onDeleteBrand,
}) => {
  const t = UI_STRINGS[language];
  const [newBrand, setNewBrand] = useState('');

  const handleAddBrandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnerMode) return;
    const trimmed = newBrand.trim();
    if (!trimmed) return;
    onAddBrand(trimmed);
    setNewBrand('');
  };

  return (
    <section className="bg-white border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Award className="w-4 h-4 text-amber-500" />
          <span>{t.authorizedBrands}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {brands.map((brand) => {
            const isActive = selectedBrand === brand;
            return (
              <div
                key={brand}
                className={`inline-flex items-center rounded-full text-xs font-bold border transition ${
                  isActive
                    ? 'bg-slate-900 text-amber-400 border-slate-900 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-amber-50/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectBrand(isActive ? null : brand)}
                  className={`py-1 cursor-pointer ${
                    isOwnerMode ? 'pl-3 pr-1.5' : 'px-3'
                  }`}
                >
                  {brand}
                </button>
                {isOwnerMode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedBrand === brand) onSelectBrand(null);
                      onDeleteBrand(brand);
                    }}
                    title={`Remove ${brand}`}
                    aria-label={`Remove ${brand}`}
                    className={`pr-2 pl-0.5 py-1 hover:text-rose-500 transition cursor-pointer ${
                      isActive ? 'text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          {selectedBrand && (
            <button
              type="button"
              onClick={() => onSelectBrand(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
            >
              <X className="w-3 h-3" />
              Clear Brand
            </button>
          )}

          {isOwnerMode && (
            <form
              onSubmit={handleAddBrandSubmit}
              className="inline-flex items-center gap-1 ml-1"
            >
              <input
                type="text"
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                placeholder="Add brand..."
                className="w-28 px-2.5 py-1 rounded-full border border-emerald-300 bg-emerald-50/40 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
