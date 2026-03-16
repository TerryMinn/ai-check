import React from 'react';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const STATUS_MAP = {
  balanced: { label: 'မှန်ကန်ပါသည် (Balanced)', icon: CheckCircle, color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
  cash_mismatch: { label: 'ငွေစာရင်းမမှန်ပါ (Cash Mismatch)', icon: AlertTriangle, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
  inventory_mismatch: { label: 'ပစ္စည်းမမှန်ပါ (Inventory Mismatch)', icon: AlertTriangle, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
  not_submitted: { label: 'မတင်ရသေးပါ (Not Submitted)', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
};

export default function FinalStatusSection({ status }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.not_submitted;
  const Icon = cfg.icon;

  return (
    <div className={`border ${cfg.border} ${cfg.bg} rounded-xl p-5`}>
      <h3 className="text-sm font-semibold text-gray-800 mb-3">နောက်ဆုံးအခြေအနေ — Final Status</h3>
      <div className="flex items-center gap-3">
        <Icon className={`w-6 h-6 ${cfg.color}`} />
        <span className={`text-lg font-bold ${cfg.color}`}>{cfg.label}</span>
      </div>
    </div>
  );
}