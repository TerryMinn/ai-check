import React from 'react';
import { ShoppingCart, Banknote, Smartphone, Truck } from 'lucide-react';

export default function SalesSummarySection({ shopOrders, cashSales, kpaySales, deliverySales }) {
  const totalSales = shopOrders.reduce((s, o) => s + (o.total || 0), 0);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">အရောင်းအကျဉ်းချုပ် — Sales Summary</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <ShoppingCart className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs text-gray-500">စုစုပေါင်းအော်ဒါ</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{shopOrders.length}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Banknote className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs text-gray-500">စုစုပေါင်းရောင်းအား</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{totalSales.toLocaleString()} Ks</p>
        </div>
      </div>
      <div className="border-t border-gray-100 pt-3 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Banknote className="w-4 h-4 text-green-600" />
            <span>ငွေသားရောင်းအား (Cash)</span>
          </div>
          <span className="font-semibold text-gray-800">{cashSales.toLocaleString()} Ks</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Smartphone className="w-4 h-4 text-blue-600" />
            <span>KPay ရောင်းအား</span>
          </div>
          <span className="font-semibold text-gray-800">{kpaySales.toLocaleString()} Ks</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Truck className="w-4 h-4 text-orange-500" />
            <span>Delivery ရောင်းအား</span>
          </div>
          <span className="font-semibold text-gray-800">{deliverySales.toLocaleString()} Ks</span>
        </div>
      </div>
    </div>
  );
}