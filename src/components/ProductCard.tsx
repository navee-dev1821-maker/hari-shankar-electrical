import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Check,
  Pencil,
  Trash2,
  Save,
  Plus,
  Minus,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import type { Language, Product } from '../types';
import { formatINR } from '../services/productService';
import { getCategoryLabel, UI_STRINGS } from '../i18n/translations';

interface ProductCardProps {
  product: Product;
  isOwnerMode: boolean;
  language: Language;
  cartQuantity: number;
  onAddToEstimate: (product: Product) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onSaveRate: (productId: string, newRate: number) => void;
  onToggleStock: (productId: string) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isOwnerMode,
  language,
  cartQuantity,
  onAddToEstimate,
  onUpdateQuantity,
  onSaveRate,
  onToggleStock,
  onEditProduct,
  onDeleteProduct,
}) => {
  const t = UI_STRINGS[language];
  const [rateInput, setRateInput] = useState(String(product.rate));
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setRateInput(String(product.rate));
  }, [product.rate]);

  const discountPercent =
    product.mrp > product.rate
      ? Math.round(((product.mrp - product.rate) / product.mrp) * 100)
      : 0;

  const handleSaveRateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(rateInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onSaveRate(product.id, parsed);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1600);
  };

  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group">
      {/* Top Image Area (Pure White Background) */}
      <div className="relative bg-white p-4 h-48 sm:h-52 flex items-center justify-center border-b border-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className={`max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 ${
            !product.inStock ? 'opacity-60 grayscale-[30%]' : ''
          }`}
          loading="lazy"
        />

        {/* Brand Badge */}
        <span className="absolute top-3 left-3 bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">
          {product.brand}
        </span>

        {/* Stock Badge */}
        <span
          className={`absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
            product.inStock
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          {product.inStock ? t.inStock : t.outOfStock}
        </span>

        {discountPercent > 0 && (
          <span className="absolute bottom-2.5 left-3 bg-amber-100 text-amber-900 border border-amber-300/70 text-[10px] font-extrabold px-2 py-0.5 rounded">
            {discountPercent}% OFF MRP
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
            {getCategoryLabel(language, product.category)}
          </p>
          <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>
        </div>

        {/* Pricing Row */}
        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-xl font-extrabold text-slate-950">
              ₹{formatINR(product.rate)}
            </span>
            <span className="text-xs font-medium text-slate-500">
              / {product.unit}
            </span>
          </div>

          {product.mrp > product.rate && (
            <span className="text-xs text-slate-400 line-through font-medium">
              MRP ₹{formatINR(product.mrp)}
            </span>
          )}
        </div>

        {/* Strict Role Separation: Customer vs. Owner Controls */}
        {!isOwnerMode ? (
          <div className="pt-1">
            {cartQuantity === 0 ? (
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => onAddToEstimate(product)}
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.inStock ? t.addToEstimate : t.outOfStockEnquire}</span>
              </button>
            ) : (
              <div className="flex items-center justify-between bg-amber-50 border border-amber-300 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(product.id, -1)}
                  className="p-2 rounded-lg bg-white hover:bg-amber-100 text-slate-900 border border-amber-200 transition cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-extrabold text-slate-900">
                  {cartQuantity} {t.inEstimate}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(product.id, 1)}
                  className="p-2 rounded-lg bg-white hover:bg-amber-100 text-slate-900 border border-amber-200 transition cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            {/* Inline Rate Editor */}
            <form onSubmit={handleSaveRateSubmit} className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  ₹
                </span>
                <input
                  type="number"
                  min={1}
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  aria-label={`Edit rate for ${product.name}`}
                  className="w-full pl-6 pr-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
              >
                {savedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    Save Rate
                  </>
                )}
              </button>
            </form>

            {/* Stock Toggle + Edit & Delete Buttons */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onToggleStock(product.id)}
                className={`inline-flex items-center justify-center gap-1 text-[11px] font-bold py-1.5 px-2 rounded-lg border transition cursor-pointer ${
                  product.inStock
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                }`}
                title="Toggle stock status"
              >
                {product.inStock ? (
                  <>
                    <ToggleRight className="w-3.5 h-3.5" />
                    Stock
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-3.5 h-3.5" />
                    Out
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onEditProduct(product)}
                className="inline-flex items-center justify-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold py-1.5 px-2 rounded-lg transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDeleteProduct(product.id)}
                className="inline-flex items-center justify-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold py-1.5 px-2 rounded-lg transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
