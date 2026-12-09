import React, { useState, useMemo } from 'react';
import { X, Calculator, ShoppingBag, CheckCircle2 } from 'lucide-react';
import type { EstimateItem, Product } from '../types';
import { formatINR } from '../services/productService';

interface WiringCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onAddAllToEstimate: (items: EstimateItem[]) => void;
}

type HomeSize = '1BHK' | '2BHK' | '3BHK' | 'CUSTOM';

export const WiringCalculatorModal: React.FC<WiringCalculatorModalProps> = ({
  isOpen,
  onClose,
  products,
  onAddAllToEstimate,
}) => {
  const [homeSize, setHomeSize] = useState<HomeSize>('2BHK');
  const [customSqFt, setCustomSqFt] = useState('1200');
  const [pipeRunFeet, setPipeRunFeet] = useState('120');
  const [addedDone, setAddedDone] = useState(false);

  const areaSqFt = useMemo(() => {
    if (homeSize === '1BHK') return 600;
    if (homeSize === '2BHK') return 1050;
    if (homeSize === '3BHK') return 1550;
    const parsed = Number(customSqFt);
    return parsed > 100 ? parsed : 1000;
  }, [homeSize, customSqFt]);

  const recommendations = useMemo(() => {
    const wire15Qty = Math.max(2, Math.ceil(areaSqFt / 220));
    const cable25Qty = Math.max(1, Math.ceil(areaSqFt / 500));
    const switchQty = Math.max(10, Math.round(areaSqFt / 40));
    const mcbQty = Math.max(4, Math.ceil(areaSqFt / 250));
    const ledQty = Math.max(4, Math.ceil(areaSqFt / 160));
    const feet = Number(pipeRunFeet) > 0 ? Number(pipeRunFeet) : 0;
    const pipeQty = feet > 0 ? Math.max(1, Math.ceil(feet / 10)) : 0; // 10 ft per standard CPVC length

    const findMatch = (id: string, fallbackKeyword: string) =>
      products.find((p) => p.id === id) ||
      products.find((p) => p.name.toLowerCase().includes(fallbackKeyword));

    const result: EstimateItem[] = [];
    const finolex = findMatch('prod-finolex-1-5', '1.5 sqmm');
    if (finolex) result.push({ product: finolex, quantity: wire15Qty });

    const polycab = findMatch('prod-polycab-3c-2-5', '2.5 sqmm');
    if (polycab) result.push({ product: polycab, quantity: cable25Qty });

    const anchor = findMatch('prod-anchor-roma-6a', 'switch');
    if (anchor) result.push({ product: anchor, quantity: switchQty });

    const havells = findMatch('prod-havells-mcb-16a', 'mcb');
    if (havells) result.push({ product: havells, quantity: mcbQty });

    const ledPanel = findMatch('prod-philips-12w-panel', 'led');
    if (ledPanel) result.push({ product: ledPanel, quantity: ledQty });

    const astral = findMatch('prod-astral-cpvc-1in', 'cpvc');
    if (astral && pipeQty > 0) result.push({ product: astral, quantity: pipeQty });

    return result;
  }, [areaSqFt, pipeRunFeet, products]);

  if (!isOpen) return null;

  const estimatedTotal = recommendations.reduce(
    (sum, r) => sum + r.product.rate * r.quantity,
    0
  );

  const handleAddAll = () => {
    onAddAllToEstimate(recommendations);
    setAddedDone(true);
    setTimeout(() => {
      setAddedDone(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500 text-slate-950">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold">
                Smart House Wiring &amp; Plumbing Calculator
              </h3>
              <p className="text-[11px] text-slate-300">
                Instant material estimate for electricians, contractors &amp; homeowners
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

        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="space-y-2">
              <label className="block font-bold text-slate-800">
                Select Home Size / Area
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['1BHK', '2BHK', '3BHK', 'CUSTOM'] as HomeSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setHomeSize(sz)}
                    className={`py-2 rounded-lg font-bold border transition cursor-pointer ${
                      homeSize === sz
                        ? 'bg-slate-900 text-amber-400 border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {sz === 'CUSTOM' ? 'Custom' : sz}
                  </button>
                ))}
              </div>
              {homeSize === 'CUSTOM' && (
                <div className="pt-1">
                  <label className="block text-[11px] text-slate-600 mb-1">
                    Area (Sq. Ft)
                  </label>
                  <input
                    type="number"
                    min={200}
                    value={customSqFt}
                    onChange={(e) => setCustomSqFt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                  />
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                Calculated for <span className="font-bold">{areaSqFt} sq.ft</span>
              </p>
            </div>

            <div className="space-y-2">
              <label className="block font-bold text-slate-800">
                CPVC Plumbing Pipe Run (in Feet)
              </label>
              <input
                type="number"
                min={0}
                value={pipeRunFeet}
                onChange={(e) => setPipeRunFeet(e.target.value)}
                placeholder="e.g. 120"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900"
              />
              <p className="text-[11px] text-slate-500">
                1 standard CPVC pipe length = 10 ft. Set 0 to skip pipes.
              </p>
            </div>
          </div>

          {/* Recommended Quantities Table */}
          <div>
            <h4 className="font-extrabold text-slate-900 mb-2 uppercase tracking-wide text-[11px]">
              Recommended Material Quantities
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold text-[11px] uppercase">
                  <tr>
                    <th className="px-3.5 py-2.5">Material</th>
                    <th className="px-3.5 py-2.5 text-center">Est. Qty</th>
                    <th className="px-3.5 py-2.5 text-right">Rate</th>
                    <th className="px-3.5 py-2.5 text-right">Est. Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recommendations.map(({ product, quantity }) => (
                    <tr key={product.id}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-bold text-slate-900">{product.name}</p>
                        <p className="text-[11px] text-slate-500">{product.brand}</p>
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-extrabold text-amber-700">
                        {quantity} {product.unit}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-600">
                        ₹{formatINR(product.rate)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-slate-900">
                        ₹{formatINR(product.rate * quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-3.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-slate-500 block font-semibold">
              Estimated Package Total
            </span>
            <span className="text-lg font-extrabold text-slate-950">
              ₹{formatINR(estimatedTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddAll}
            disabled={recommendations.length === 0}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl transition cursor-pointer"
          >
            {addedDone ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Added to Estimate List!
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                Add All Recommended Items to Estimate List
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
