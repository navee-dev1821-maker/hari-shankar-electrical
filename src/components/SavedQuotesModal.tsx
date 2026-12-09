import React from 'react';
import {
  X,
  ClipboardList,
  Trash2,
  MessageCircle,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';
import type { SavedQuote, StoreSettings } from '../types';
import type { CustomerPublicProfile } from '../services/authService';
import { formatINR } from '../services/productService';

interface SavedQuotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: CustomerPublicProfile | null;
  quotes: SavedQuote[];
  storeSettings: StoreSettings;
  onLoadQuote: (quote: SavedQuote) => void;
  onDeleteQuote: (quoteId: string) => void;
}

export const SavedQuotesModal: React.FC<SavedQuotesModalProps> = ({
  isOpen,
  onClose,
  customer,
  quotes,
  storeSettings,
  onLoadQuote,
  onDeleteQuote,
}) => {
  if (!isOpen || !customer) return null;

  const buildQuoteWhatsAppUrl = (quote: SavedQuote) => {
    const lines = [
      `*SAVED ESTIMATE / ORDER ENQUIRY*`,
      `*${storeSettings.shopName}*`,
      `Date: ${new Date(quote.createdAt).toLocaleString('en-IN')}`,
      `----------------------------`,
      ...quote.items.map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} (${item.product.brand}) — ${
            item.quantity
          } ${item.product.unit} x ₹${formatINR(item.product.rate)} = ₹${formatINR(
            item.product.rate * item.quantity
          )}`
      ),
      `----------------------------`,
      `*Estimated Total: ₹${formatINR(quote.totalAmount)}*`,
      `Customer: ${customer.fullName}`,
      `Phone: ${customer.mobile}`,
    ];
    if (customer.address) lines.push(`Delivery Address: ${customer.address}`);
    lines.push(`Please confirm availability and final bill.`);

    return `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold">
                My Saved Estimates ({quotes.length})
              </h3>
              <p className="text-[11px] text-slate-300">
                {customer.fullName} • {customer.mobile}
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

        <div className="p-5 overflow-y-auto space-y-3 bg-slate-50 flex-1">
          {quotes.length === 0 ? (
            <div className="text-center py-12 px-4 bg-white rounded-xl border border-slate-200">
              <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">
                No saved estimates yet
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Add items to your Estimate List and click &ldquo;Save Quote&rdquo; to keep a history here.
              </p>
            </div>
          ) : (
            quotes.map((quote) => (
              <div
                key={quote.id}
                className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      {new Date(quote.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-950">
                    Total: ₹{formatINR(quote.totalAmount)}
                  </div>
                </div>

                <ul className="space-y-1 text-xs text-slate-700">
                  {quote.items.map((item) => (
                    <li
                      key={item.product.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate">
                        <span className="font-bold">{item.quantity}x</span>{' '}
                        {item.product.name} ({item.product.brand})
                      </span>
                      <span className="font-semibold text-slate-900 shrink-0">
                        ₹{formatINR(item.product.rate * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onDeleteQuote(quote.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadQuote(quote);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      Load into Cart
                    </button>
                    <a
                      href={buildQuoteWhatsAppUrl(quote)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Send on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
