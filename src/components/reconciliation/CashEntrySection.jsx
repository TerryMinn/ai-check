import React from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

export default function CashEntrySection({
  cashExpected, kpayExpected,
  cashActual, onCashActualChange,
  kpayActual, onKpayActualChange
}) {
  const cashDiff = cashActual !== '' ? (parseFloat(cashActual) || 0) - cashExpected : null;
  const kpayDiff = kpayActual !== '' ? (parseFloat(kpayActual) || 0) - kpayExpected : null;

  const DiffBadge = ({ diff }) => {
    if (diff === null) return null;
    const isZero = diff === 0;
    const isPositive = diff > 0;
    return (
      <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${
        isZero ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
      }`}>
        {isZero ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
        <span className="font-semibold">
          {isZero ? 'မှန်ကန် (Balanced)' : `${isPositive ? '+' : ''}${diff.toLocaleString()} Ks`}
        </span>
      </div>
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">အမှန်တကယ်ငွေစာရင်း — Actual Cash Entry</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Cash */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">ငွေသားကောက်ခံ (Cash Counted)</label>
            <input
              type="number"
              value={cashActual}
              onChange={e => onCashActualChange(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Expected: {cashExpected.toLocaleString()} Ks</span>
          </div>
          <DiffBadge diff={cashDiff} />
        </div>

        {/* KPay */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">KPay လက်ခံရရှိ (KPay Received)</label>
            <input
              type="number"
              value={kpayActual}
              onChange={e => onKpayActualChange(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Expected: {kpayExpected.toLocaleString()} Ks</span>
          </div>
          <DiffBadge diff={kpayDiff} />
        </div>
      </div>
    </div>
  );
}