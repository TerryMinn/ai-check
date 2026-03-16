import React from 'react';

export default function ReconFilterBar({
  selectedDate, onDateChange,
  selectedShop, onShopChange,
  selectedStatus, onStatusChange,
  shops
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex flex-wrap gap-3 items-center">
      <div>
        <label className="block text-xs text-gray-500 mb-1">ရက်စွဲ</label>
        <input
          type="date"
          value={selectedDate}
          onChange={e => onDateChange(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">ဆိုင်ခွဲ</label>
        <select
          value={selectedShop}
          onChange={e => onShopChange(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
        >
          <option value="all">အားလုံး</option>
          {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">အခြေအနေ</label>
        <select
          value={selectedStatus}
          onChange={e => onStatusChange(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
        >
          <option value="all">အားလုံး</option>
          <option value="balanced">မှန်ကန် (Balanced)</option>
          <option value="cash_mismatch">ငွေမမှန် (Cash Mismatch)</option>
          <option value="inventory_mismatch">ပစ္စည်းမမှန် (Inventory Mismatch)</option>
          <option value="not_submitted">မတင်ရသေး (Not Submitted)</option>
        </select>
      </div>
    </div>
  );
}