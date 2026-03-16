import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, subDays } from 'date-fns';
import { Search, Save, RotateCcw, Zap, ChevronDown, CheckCircle2 } from 'lucide-react';

const today = format(new Date(), 'yyyy-MM-dd');
const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

export default function DailyStockInput() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedShopId, setSelectedShopId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [inputs, setInputs] = useState({});
  const [quickFill, setQuickFill] = useState(false);
  const [saved, setSaved] = useState(false);
  const inputRefs = useRef({});

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.filter({ is_active: true }),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.filter({ is_active: true }, 'sort_order'),
  });

  // Yesterday orders for sold calculation
  const { data: yesterdayOrders = [] } = useQuery({
    queryKey: ['orders-yesterday', selectedShopId],
    queryFn: async () => {
      const all = await base44.entities.Order.filter({ status: 'completed' });
      return all.filter(o => {
        const d = o.created_date?.slice(0, 10);
        return d === yesterday && (!selectedShopId || o.shop_id === selectedShopId);
      });
    },
    enabled: true,
  });

  // Today's existing stock entries
  const { data: todayStocks = [] } = useQuery({
    queryKey: ['daily-stocks', selectedDate, selectedShopId],
    queryFn: async () => {
      const all = await base44.entities.DailyStock.filter({ stock_date: selectedDate });
      return all.filter(s => !selectedShopId || s.shop_id === selectedShopId);
    },
  });

  // Yesterday's stock entries (for remaining calc)
  const { data: yesterdayStocks = [] } = useQuery({
    queryKey: ['daily-stocks-yesterday', selectedShopId],
    queryFn: async () => {
      const all = await base44.entities.DailyStock.filter({ stock_date: yesterday });
      return all.filter(s => !selectedShopId || s.shop_id === selectedShopId);
    },
  });

  // Set default shop
  useEffect(() => {
    if (shops.length > 0 && !selectedShopId) {
      setSelectedShopId(shops[0].id);
    }
  }, [shops]);

  // Pre-fill inputs from existing stocks
  useEffect(() => {
    const map = {};
    todayStocks.forEach(s => { map[s.product_id] = s.stock_input ?? 0; });
    setInputs(map);
  }, [todayStocks]);

  // Compute per-product sold yesterday
  const soldYesterdayMap = useMemo(() => {
    const map = {};
    yesterdayOrders.forEach(order => {
      (order.items || []).forEach(item => {
        map[item.product_id] = (map[item.product_id] || 0) + (item.quantity || 0);
      });
    });
    return map;
  }, [yesterdayOrders]);

  // Yesterday stock input map
  const yesterdayInputMap = useMemo(() => {
    const map = {};
    yesterdayStocks.forEach(s => { map[s.product_id] = s.stock_input ?? 0; });
    return map;
  }, [yesterdayStocks]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const catMatch = selectedCategory === 'all' || p.category_id === selectedCategory;
      const searchMatch = !search || p.name.toLowerCase().includes(search.toLowerCase());
      return catMatch && searchMatch;
    });
  }, [products, selectedCategory, search]);

  // Row calculations
  const rows = useMemo(() => {
    return filteredProducts.map(p => {
      const yesterdayInput = yesterdayInputMap[p.id] || 0;
      const soldYesterday = soldYesterdayMap[p.id] || 0;
      const remaining = yesterdayInput - soldYesterday;
      const todayInput = inputs[p.id] ?? 0;
      const expectedRemaining = remaining + todayInput;
      const recommended = Math.max(0, Math.ceil(soldYesterday * 1.15));
      return { ...p, yesterdayInput, soldYesterday, remaining, todayInput, expectedRemaining, recommended };
    });
  }, [filteredProducts, yesterdayInputMap, soldYesterdayMap, inputs]);

  // Summary
  const summary = useMemo(() => ({
    totalProducts: rows.length,
    totalSoldYesterday: rows.reduce((s, r) => s + r.soldYesterday, 0),
    totalRemaining: rows.reduce((s, r) => s + r.remaining, 0),
    totalTodayInput: rows.reduce((s, r) => s + r.todayInput, 0),
  }), [rows]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const shopId = selectedShopId;
      for (const [product_id, stock_input] of Object.entries(inputs)) {
        const existing = todayStocks.find(s => s.product_id === product_id && s.shop_id === shopId);
        if (existing) {
          await base44.entities.DailyStock.update(existing.id, { stock_input });
        } else {
          await base44.entities.DailyStock.create({ product_id, shop_id: shopId, stock_date: selectedDate, stock_input });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-stocks'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  });

  const handleInput = useCallback((productId, value) => {
    const num = parseInt(value) || 0;
    setInputs(prev => ({ ...prev, [productId]: num < 0 ? 0 : num }));
  }, []);

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      const nextId = filteredProducts[idx + 1]?.id;
      if (nextId && inputRefs.current[nextId]) {
        inputRefs.current[nextId].focus();
        inputRefs.current[nextId].select();
      }
    }
  };

  const getStockColor = (val) => {
    if (val < 0) return 'text-red-600 bg-red-50';
    if (val < 20) return 'text-amber-600 bg-amber-50';
    return 'text-green-700 bg-green-50';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Daily Stock Input</h1>
            <p className="text-sm text-gray-500 mt-0.5">Enter today's stock quantities — the system handles the rest.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuickFill(!quickFill)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                quickFill ? 'bg-amber-500 text-white border-amber-500' : 'border-gray-200 text-gray-600 hover:border-amber-300 hover:text-amber-600'
              }`}
            >
              <Zap className="w-4 h-4" />
              Quick Fill
            </button>
            <button
              onClick={() => setInputs({})}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm ${
                saved ? 'bg-green-500 text-white' : 'bg-amber-500 hover:bg-amber-600 text-white'
              }`}
            >
              {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? 'Saved!' : 'Save Inputs'}
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
          <select
            value={selectedShopId}
            onChange={e => setSelectedShopId(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
          >
            {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCategory === 'all' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCategory === cat.id ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <div className="relative ml-auto">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search product..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 w-48"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="px-6 pt-4 pb-2 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Products', value: summary.totalProducts, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Sold Yesterday', value: summary.totalSoldYesterday, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Total Remaining', value: summary.totalRemaining, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: "Today's Input", value: summary.totalTodayInput, color: 'text-green-600', bg: 'bg-green-50' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} rounded-xl px-4 py-3`}>
            <p className="text-xs text-gray-500 font-medium">{c.label}</p>
            <p className={`text-2xl font-bold mt-0.5 ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="px-6 pb-8">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="sticky left-0 bg-gray-50 text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">#</th>
                  <th className="sticky left-8 bg-gray-50 text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap min-w-40">Product</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Yesterday Stock</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Sold Yesterday</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Remaining</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Recommended</th>
                  <th className="text-center px-4 py-3 font-semibold text-amber-600 whitespace-nowrap">Today's Input ✏️</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Expected Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-gray-400">No products found</td>
                  </tr>
                ) : rows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`transition-colors ${quickFill ? 'bg-amber-50/30' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-4 py-3 text-gray-400 text-xs">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{row.name}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{row.yesterdayInput}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{row.soldYesterday}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${getStockColor(row.remaining)}`}>
                        {row.remaining}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.recommended > 0 ? (
                        <span className="text-blue-600 font-medium text-xs bg-blue-50 px-2 py-0.5 rounded-md">{row.recommended}</span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        ref={el => inputRefs.current[row.id] = el}
                        type="number"
                        min="0"
                        value={inputs[row.id] ?? ''}
                        placeholder="0"
                        onChange={e => handleInput(row.id, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, idx)}
                        onFocus={e => e.target.select()}
                        className={`w-24 text-center px-2 py-1.5 border rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all ${
                          quickFill ? 'border-amber-300 bg-amber-50' : 'border-gray-200 bg-white'
                        }`}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${getStockColor(row.expectedRemaining)}`}>
                        {row.expectedRemaining}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3 text-center">
          💡 Tip: Use <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 font-mono">Tab</kbd> or <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 font-mono">Enter</kbd> to move between inputs quickly.
        </p>
      </div>
    </div>
  );
}