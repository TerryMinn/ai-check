import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Package } from 'lucide-react';

export default function LowStockAlert({ lowStockItems }) {
  const [expanded, setExpanded] = useState(false);

  if (!lowStockItems || lowStockItems.length === 0) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl overflow-hidden">
      <button
        className="w-full p-4 flex items-center justify-between hover:bg-red-100 transition-colors"
        onClick={() => setExpanded(v => !v)}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-left">
            <p className="font-semibold text-red-800">Low Stock Alert</p>
            <p className="text-sm text-red-600">
              {lowStockItems.length} item{lowStockItems.length !== 1 ? 's' : ''} need reordering
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-red-600 text-white text-xs font-bold rounded-full">
            {lowStockItems.length}
          </span>
          {expanded
            ? <ChevronUp className="w-4 h-4 text-red-600" />
            : <ChevronDown className="w-4 h-4 text-red-600" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-red-200 p-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
            {lowStockItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-red-100">
                <Package className="w-4 h-4 text-red-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.productName}</p>
                  <p className="text-xs text-gray-500 truncate">{item.shopName}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-red-600">{item.quantity}</p>
                  <p className="text-xs text-gray-400">min {item.low_stock_threshold || 10}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}