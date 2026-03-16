import React from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

export default function InventoryReconSection({
  openingStock, soldQuantity, expectedRemaining,
  actualRemaining, onActualRemainingChange
}) {
  const diff = actualRemaining !== '' ? (parseInt(actualRemaining) || 0) - expectedRemaining : null;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">လက်ကျန်ပစ္စည်းစစ်ဆေးခြင်း — Inventory Reconciliation</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500 mb-1">Opening Stock</p>
          <p className="text-xl font-bold text-gray-800">{openingStock}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500 mb-1">ရောင်းချခဲ့ (Sold)</p>
          <p className="text-xl font-bold text-red-600">{soldQuantity}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500 mb-1">Expected Remaining</p>
          <p className="text-xl font-bold text-gray-800">{expectedRemaining}</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-3 text-center">
          <p className="text-xs text-amber-700 font-medium mb-1">Actual Remaining</p>
          <input
            type="number"
            value={actualRemaining}
            onChange={e => onActualRemainingChange(e.target.value)}
            placeholder="0"
            className="w-full text-center text-xl font-bold bg-transparent border-b-2 border-amber-300 focus:outline-none focus:border-amber-500 text-gray-900"
          />
        </div>
      </div>
      {diff !== null && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg ${
          diff === 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {diff === 0 ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span className="text-sm font-semibold">
            {diff === 0
              ? 'ပစ္စည်းမှန်ကန်ပါသည် (Inventory Balanced)'
              : `ကွာဟချက် ${diff > 0 ? '+' : ''}${diff} units`}
          </span>
        </div>
      )}
    </div>
  );
}