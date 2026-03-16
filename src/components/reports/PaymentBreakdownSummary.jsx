import React from 'react';
import { Banknote, Smartphone, Bike } from 'lucide-react';

const PAYMENT_CONFIG = [
  { id: 'cash',      label: 'Cash',      icon: Banknote,    color: 'text-emerald-600', dot: 'bg-emerald-500' },
  { id: 'kpay',     label: 'KPay',      icon: Smartphone,  color: 'text-blue-600',    dot: 'bg-blue-500' },
  { id: 'wavepay',  label: 'Wave Pay',  icon: Smartphone,  color: 'text-yellow-600',  dot: 'bg-yellow-500' },
  { id: 'ayapay',   label: 'AYA Pay',   icon: Smartphone,  color: 'text-red-600',     dot: 'bg-red-500' },
  { id: 'foodpanda',label: 'Foodpanda', icon: Bike,        color: 'text-pink-600',    dot: 'bg-pink-500' },
  { id: 'grab',     label: 'Grab',      icon: Bike,        color: 'text-teal-600',    dot: 'bg-teal-500' },
];

export default function PaymentBreakdownSummary({ breakdown, totalSales }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-base font-bold text-gray-800 mb-4">Payment Breakdown</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {PAYMENT_CONFIG.map(({ id, label, icon: Icon, color, dot }) => {
          const amount = breakdown[id] ?? 0;
          const pct = totalSales > 0 ? ((amount / totalSales) * 100).toFixed(1) : '0.0';
          return (
            <div key={id} className="flex flex-col gap-2 p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${dot} flex-shrink-0`} />
                <span className="text-xs font-medium text-gray-600">{label}</span>
              </div>
              <p className={`text-lg font-bold ${color}`}>{amount.toLocaleString()} K</p>
              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${dot}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-gray-400">{pct}%</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}