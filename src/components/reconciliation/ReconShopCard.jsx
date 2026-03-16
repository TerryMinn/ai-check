import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';

const STATUS_CONFIG = {
  balanced: { label: 'Balanced', labelMm: 'မှန်ကန်', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  cash_mismatch: { label: 'Cash Mismatch', labelMm: 'ငွေမမှန်', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  inventory_mismatch: { label: 'Inventory Mismatch', labelMm: 'ပစ္စည်းမမှန်', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  not_submitted: { label: 'Not Submitted', labelMm: 'မတင်ရသေး', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200' },
};

export default function ReconShopCard({ shop, reconData, onClick }) {
  const status = reconData?.status || 'not_submitted';
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-white border ${reconData ? cfg.border : 'border-gray-200'} rounded-xl p-4 hover:shadow-md transition-all group`}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900 text-sm">{shop.name}</h3>
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
          <Icon className="w-3.5 h-3.5" />
          {cfg.labelMm}
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-gray-500">စုစုပေါင်းရောင်းအား</span>
          <span className="font-semibold text-gray-800">
            {reconData ? `${(reconData.total_sales || 0).toLocaleString()} Ks` : '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">ငွေသား (Expected)</span>
          <span className="font-medium text-gray-700">
            {reconData ? `${(reconData.cash_expected || 0).toLocaleString()} Ks` : '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">KPay (Expected)</span>
          <span className="font-medium text-gray-700">
            {reconData ? `${(reconData.kpay_expected || 0).toLocaleString()} Ks` : '—'}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-end text-xs text-gray-400 group-hover:text-amber-600 transition-colors">
        <span>အသေးစိတ်ကြည့်ရန်</span>
        <ArrowRight className="w-3.5 h-3.5 ml-1" />
      </div>
    </button>
  );
}