import React from 'react';
import { X, MapPin, Phone, Clock, MessageCircle, Zap } from 'lucide-react';
import type { StoreSettings } from '../types';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeSettings: StoreSettings;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  storeSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500 text-slate-950">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">{storeSettings.shopName}</h3>
              <p className="text-[11px] text-amber-300">{storeSettings.tagline}</p>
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

        <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-700">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Store Address</p>
              <p className="text-slate-600 text-xs mt-0.5">{storeSettings.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Phone &amp; Wholesale Desk</p>
              <a
                href={`tel:${storeSettings.phoneDisplay.replace(/\s+/g, '')}`}
                className="text-emerald-700 font-bold text-xs hover:underline"
              >
                {storeSettings.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Business Hours</p>
              <p className="text-slate-600 text-xs mt-0.5">{storeSettings.hours}</p>
            </div>
          </div>

          <div className="pt-2">
            <a
              href={`https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${storeSettings.shopName}, I would like to connect regarding an order.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp ({storeSettings.phoneDisplay})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
