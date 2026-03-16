import React from 'react';
import { Trash2 } from 'lucide-react';

export default function WasteEntrySection({ wasteQty, onWasteQtyChange }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">ပျက်စီးပစ္စည်း — Waste / Damaged</h3>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
          <Trash2 className="w-5 h-5 text-red-500" />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-600 mb-1.5">ပျက်စီး/သက်တမ်းကုန် အရေအတွက်</label>
          <input
            type="number"
            min="0"
            value={wasteQty}
            onChange={e => onWasteQtyChange(e.target.value)}
            placeholder="0"
            className="w-full max-w-xs px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>
      </div>
      {wasteQty && parseInt(wasteQty) > 0 && (
        <p className="text-xs text-gray-500 mt-3">
          Waste reduces remaining stock by <span className="font-semibold text-red-600">{wasteQty}</span> units.
        </p>
      )}
    </div>
  );
}