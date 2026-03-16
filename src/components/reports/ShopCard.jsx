import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  ChevronDown, ChevronUp, CheckCircle, Calculator,
  Banknote, Smartphone, Bike, AlertTriangle
} from 'lucide-react';

const PAYMENT_CONFIG = [
  { id: 'cash',      label: 'Cash',      icon: Banknote,   color: 'text-emerald-600' },
  { id: 'kpay',     label: 'KPay',      icon: Smartphone, color: 'text-blue-600' },
  { id: 'wavepay',  label: 'Wave Pay',  icon: Smartphone, color: 'text-yellow-600' },
  { id: 'ayapay',   label: 'AYA Pay',   icon: Smartphone, color: 'text-red-600' },
  { id: 'foodpanda',label: 'Foodpanda', icon: Bike,       color: 'text-pink-600' },
  { id: 'grab',     label: 'Grab',      icon: Bike,       color: 'text-teal-600' },
];

export default function ShopCard({ shopData, onReconcile }) {
  const { shop, totalSales, totalOrders, breakdown, walkinSales, deliverySales, existingReport } = shopData;
  const [showPayments, setShowPayments] = useState(false);
  const isReconciled = existingReport?.is_reconciled;
  const diff = existingReport?.cash_difference;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white">
        <h3 className="font-bold text-lg">{shop.name}</h3>
        {isReconciled ? (
          <span className="flex items-center gap-1.5 text-xs bg-white/20 px-2.5 py-1 rounded-full font-medium">
            <CheckCircle className="w-3.5 h-3.5" />
            Reconciled
          </span>
        ) : (
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-medium">
            Pending
          </span>
        )}
      </div>

      {/* Key Metrics */}
      <div className="p-5 grid grid-cols-2 gap-3">
        <div className="col-span-2 flex items-center justify-between p-3 bg-amber-50 rounded-xl">
          <span className="text-sm text-amber-700 font-medium">Total Sales</span>
          <span className="text-xl font-bold text-amber-800">{totalSales.toLocaleString()} K</span>
        </div>
        <div className="p-3 bg-blue-50 rounded-xl text-center">
          <p className="text-xs text-blue-600 mb-1">Walk-in</p>
          <p className="font-bold text-blue-700">{walkinSales.toLocaleString()} K</p>
        </div>
        <div className="p-3 bg-pink-50 rounded-xl text-center">
          <p className="text-xs text-pink-600 mb-1">Delivery</p>
          <p className="font-bold text-pink-700">{deliverySales.toLocaleString()} K</p>
        </div>
        <div className="col-span-2 flex items-center justify-between px-3 py-2 border border-gray-100 rounded-xl">
          <span className="text-sm text-gray-500">Total Orders</span>
          <span className="font-bold text-gray-800">{totalOrders}</span>
        </div>
      </div>

      {/* Reconciliation result */}
      {isReconciled && (
        <div className={`mx-5 mb-3 px-4 py-3 rounded-xl flex items-center gap-3 ${
          diff === 0 ? 'bg-green-50' : diff > 0 ? 'bg-blue-50' : 'bg-red-50'
        }`}>
          {diff === 0
            ? <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
            : <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
          }
          <div className="flex-1 flex items-center justify-between text-sm">
            <span className={diff === 0 ? 'text-green-700' : diff > 0 ? 'text-blue-700' : 'text-red-700'}>
              Cash Difference
            </span>
            <span className={`font-bold ${diff === 0 ? 'text-green-700' : diff > 0 ? 'text-blue-700' : 'text-red-700'}`}>
              {diff > 0 ? '+' : ''}{diff?.toLocaleString()} K
            </span>
          </div>
        </div>
      )}

      {/* Collapsible Payment Details */}
      <div className="border-t border-gray-50">
        <button
          onClick={() => setShowPayments(!showPayments)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm text-gray-500 hover:bg-gray-50 transition-colors"
        >
          <span className="font-medium">View Payment Details</span>
          {showPayments
            ? <ChevronUp className="w-4 h-4" />
            : <ChevronDown className="w-4 h-4" />
          }
        </button>
        {showPayments && (
          <div className="px-5 pb-4 space-y-2">
            {PAYMENT_CONFIG.map(({ id, label, icon: Icon, color }) => (
              <div key={id} className="flex items-center justify-between text-sm">
                <span className={`flex items-center gap-2 ${color}`}>
                  <Icon className="w-4 h-4" />
                  {label}
                </span>
                <span className="font-semibold text-gray-700">{(breakdown[id] ?? 0).toLocaleString()} K</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action */}
      <div className="px-5 pb-5">
        <Button
          onClick={() => onReconcile(shopData)}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-md"
        >
          <Calculator className="w-4 h-4 mr-2" />
          {isReconciled ? 'Re-reconcile' : 'Reconcile Cash'}
        </Button>
      </div>
    </div>
  );
}