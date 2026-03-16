import React from 'react';
import { Trash2, Minus, Plus, ShoppingCart } from 'lucide-react';

export default function OrderPanel({
  items, total,
  onUpdateQuantity, onRemoveItem, onClearCart,
  onCheckout
}) {
  return (
    <div className="w-80 xl:w-96 bg-white border-l border-gray-200 flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-gray-400" />
          <span className="font-semibold text-gray-800 text-sm">
            အော်ဒါ{items.length > 0 ? ` (${items.length})` : ''}
          </span>
        </div>
        {items.length > 0 && (
          <button
            onClick={onClearCart}
            className="text-xs text-red-500 hover:text-red-600 font-medium transition-colors"
          >
            ရှင်းလင်း
          </button>
        )}
      </div>

      {/* Cart Items */}
      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-300 gap-3">
          <ShoppingCart className="w-10 h-10" />
          <span className="text-sm">ပစ္စည်းထည့်ပါ</span>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {items.map(item => (
            <div key={item.product_id} className="px-4 py-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-sm font-medium text-gray-800 leading-snug flex-1">{item.name}</span>
                <button
                  onClick={() => onRemoveItem(item.product_id)}
                  className="text-gray-300 hover:text-red-400 flex-shrink-0 transition-colors mt-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => onUpdateQuantity(item.product_id, item.quantity - 1)}
                    className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 text-gray-500 transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-gray-800">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.product_id, item.quantity + 1)}
                    className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 text-gray-500 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <span className="text-sm font-bold text-gray-900">{item.subtotal.toLocaleString()} Ks</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer: Total + Checkout */}
      <div className="border-t border-gray-200 p-4 space-y-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">စုစုပေါင်း</span>
          <span className="text-2xl font-bold text-gray-900">{total.toLocaleString()} Ks</span>
        </div>
        <button
          onClick={onCheckout}
          disabled={items.length === 0}
          className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
        >
          Checkout →
        </button>
      </div>
    </div>
  );
}