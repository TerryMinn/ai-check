import React, { useState } from 'react';
import { Search } from 'lucide-react';

export default function ProductGrid({ products, selectedCategory, onAddToCart }) {
  const [search, setSearch] = useState('');

  const filtered = products.filter(p => {
    const catMatch = selectedCategory === 'all' || p.category_id === selectedCategory;
    const searchMatch =
      !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.name_en?.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
      {/* Search Bar */}
      <div className="px-3 py-2.5 bg-white border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="ပစ္စည်းရှာရန်..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
          />
        </div>
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map(product => (
            <button
              key={product.id}
              onClick={() => onAddToCart(product)}
              className="bg-white rounded-xl border border-gray-200 p-4 text-left hover:border-amber-400 hover:bg-amber-50/40 active:scale-95 active:bg-amber-50 transition-all flex flex-col min-h-[120px] justify-between group"
            >
              <span className="font-semibold text-gray-800 text-sm leading-snug">
                {product.name}
              </span>
              <span className="text-amber-600 font-bold text-base mt-3 block">
                {product.price?.toLocaleString()} Ks
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 xl:col-span-4 text-center py-16 text-gray-400 text-sm">
              ပစ္စည်းမတွေ့ပါ
            </div>
          )}
        </div>
      </div>
    </div>
  );
}