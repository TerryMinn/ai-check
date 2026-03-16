import React from 'react';
import { DollarSign, Users, Bike, ShoppingCart } from 'lucide-react';

const cards = [
  {
    key: 'totalSales',
    label: 'Total Sales',
    icon: DollarSign,
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    format: (v) => `${v.toLocaleString()} K`,
  },
  {
    key: 'walkinSales',
    label: 'Walk-in Sales',
    icon: Users,
    color: 'from-blue-500 to-indigo-500',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    format: (v) => `${v.toLocaleString()} K`,
  },
  {
    key: 'deliverySales',
    label: 'Delivery Sales',
    icon: Bike,
    color: 'from-pink-500 to-rose-500',
    bg: 'bg-pink-50',
    text: 'text-pink-700',
    format: (v) => `${v.toLocaleString()} K`,
  },
  {
    key: 'totalOrders',
    label: 'Total Orders',
    icon: ShoppingCart,
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    format: (v) => v.toLocaleString(),
  },
];

export default function DailySummaryCards({ summary }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ key, label, icon: Icon, color, bg, text, format }) => (
        <div
          key={key}
          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">{label}</span>
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow`}>
              <Icon className="w-4 h-4 text-white" />
            </div>
          </div>
          <p className={`text-2xl font-bold ${text}`}>{format(summary[key] ?? 0)}</p>
        </div>
      ))}
    </div>
  );
}