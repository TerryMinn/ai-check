import React, { useState, useMemo } from 'react';
import { TrendingUp, Package, AlertTriangle, ChevronUp, ChevronDown, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

function SortIcon({ column, sortCol, sortDir }) {
  if (sortCol !== column) return <ChevronUp className="w-3 h-3 text-gray-300" />;
  return sortDir === 'asc'
    ? <ChevronUp className="w-3 h-3 text-amber-500" />
    : <ChevronDown className="w-3 h-3 text-amber-500" />;
}

function SortableTh({ label, column, sortCol, sortDir, onSort }) {
  return (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:text-gray-700 select-none whitespace-nowrap"
      onClick={() => onSort(column)}
    >
      <div className="flex items-center gap-1">
        {label}
        <SortIcon column={column} sortCol={sortCol} sortDir={sortDir} />
      </div>
    </th>
  );
}

export default function ProductPerformanceAnalytics({
  filteredOrders, productions, products, inventory, shopMap, selectedDate, selectedShop
}) {
  const [topSearch, setTopSearch] = useState('');
  const [topSort, setTopSort] = useState({ col: 'quantity', dir: 'desc' });
  const [prodSearch, setProdSearch] = useState('');
  const [prodSort, setProdSort] = useState({ col: 'produced', dir: 'desc' });
  const [lowSearch, setLowSearch] = useState('');

  // ── Top Selling Products ──────────────────────────────────────────────────
  const topSellingData = useMemo(() => {
    const map = {};
    filteredOrders.forEach(order => {
      (order.items || []).forEach(item => {
        const key = item.product_id || item.name;
        if (!map[key]) {
          map[key] = { name: item.name, quantity: 0, revenue: 0, shopSales: {} };
        }
        map[key].quantity += item.quantity || 0;
        map[key].revenue += item.subtotal || 0;
        const sid = order.shop_id;
        map[key].shopSales[sid] = (map[key].shopSales[sid] || 0) + (item.quantity || 0);
      });
    });
    return Object.values(map).map(p => ({
      ...p,
      topBranch: shopMap[
        Object.entries(p.shopSales).sort((a, b) => b[1] - a[1])[0]?.[0]
      ] || '—',
    }));
  }, [filteredOrders, shopMap]);

  const topFiltered = useMemo(() => {
    let data = topSellingData.filter(p =>
      !topSearch || p.name.toLowerCase().includes(topSearch.toLowerCase())
    );
    data = [...data].sort((a, b) => {
      const va = a[topSort.col] ?? 0;
      const vb = b[topSort.col] ?? 0;
      if (typeof va === 'string') return topSort.dir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      return topSort.dir === 'asc' ? va - vb : vb - va;
    });
    return data.slice(0, 10);
  }, [topSellingData, topSearch, topSort]);

  const handleTopSort = col =>
    setTopSort(p => ({ col, dir: p.col === col && p.dir === 'desc' ? 'asc' : 'desc' }));

  // ── Production vs Sales ───────────────────────────────────────────────────
  const productionVsSalesData = useMemo(() => {
    const dayProds = productions.filter(p =>
      p.production_date === selectedDate &&
      (selectedShop === 'all' || p.shop_id === selectedShop)
    );

    const produced = {};
    dayProds.forEach(p => {
      const name = products.find(pr => pr.id === p.product_id)?.name || 'Unknown';
      produced[name] = (produced[name] || 0) + (p.quantity || 0);
    });

    const sold = {};
    filteredOrders.forEach(order => {
      (order.items || []).forEach(item => {
        sold[item.name] = (sold[item.name] || 0) + (item.quantity || 0);
      });
    });

    const allNames = new Set([...Object.keys(produced), ...Object.keys(sold)]);
    return Array.from(allNames)
      .map(name => ({
        name,
        produced: produced[name] || 0,
        sold: sold[name] || 0,
        remaining: (produced[name] || 0) - (sold[name] || 0),
      }))
      .filter(p => p.produced > 0);
  }, [productions, filteredOrders, products, selectedDate, selectedShop]);

  const prodFiltered = useMemo(() => {
    let data = productionVsSalesData.filter(p =>
      !prodSearch || p.name.toLowerCase().includes(prodSearch.toLowerCase())
    );
    data = [...data].sort((a, b) => {
      const va = a[prodSort.col] ?? 0;
      const vb = b[prodSort.col] ?? 0;
      if (typeof va === 'string') return prodSort.dir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      return prodSort.dir === 'asc' ? va - vb : vb - va;
    });
    return data;
  }, [productionVsSalesData, prodSearch, prodSort]);

  const handleProdSort = col =>
    setProdSort(p => ({ col, dir: p.col === col && p.dir === 'desc' ? 'asc' : 'desc' }));

  // ── Low Selling Products ──────────────────────────────────────────────────
  const lowSellingData = useMemo(() => {
    const sold = {};
    filteredOrders.forEach(order => {
      (order.items || []).forEach(item => {
        const key = item.product_id || item.name;
        if (!sold[key]) sold[key] = { name: item.name, product_id: item.product_id, quantity: 0 };
        sold[key].quantity += item.quantity || 0;
      });
    });

    const getStock = (productId) =>
      inventory
        .filter(i => i.product_id === productId && (selectedShop === 'all' || i.shop_id === selectedShop))
        .reduce((s, i) => s + (i.quantity || 0), 0);

    const lowItems = Object.values(sold)
      .filter(p => p.quantity < 5)
      .map(p => ({ ...p, stock: getStock(p.product_id) }));

    const soldIds = new Set(Object.values(sold).map(p => p.product_id).filter(Boolean));
    const noSalesItems = products
      .filter(p => !soldIds.has(p.id))
      .map(p => { const stock = getStock(p.id); return stock > 0 ? { name: p.name, product_id: p.id, quantity: 0, stock } : null; })
      .filter(Boolean);

    return [...lowItems, ...noSalesItems]
      .filter(p => !lowSearch || p.name.toLowerCase().includes(lowSearch.toLowerCase()))
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 20);
  }, [filteredOrders, products, inventory, selectedShop, lowSearch]);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Product Performance Analytics</h2>
        <p className="text-sm text-gray-400">Reflects current filter selection</p>
      </div>

      {/* ── Top Selling Products ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
            <h3 className="font-bold text-gray-900">Top Selling Products</h3>
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Top 10</span>
          </div>
          <div className="relative w-44">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <Input placeholder="Search..." value={topSearch} onChange={e => setTopSearch(e.target.value)} className="pl-8 h-8 text-sm" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase w-8">#</th>
                <SortableTh label="Product" column="name" sortCol={topSort.col} sortDir={topSort.dir} onSort={handleTopSort} />
                <SortableTh label="Units Sold" column="quantity" sortCol={topSort.col} sortDir={topSort.dir} onSort={handleTopSort} />
                <SortableTh label="Revenue" column="revenue" sortCol={topSort.col} sortDir={topSort.dir} onSort={handleTopSort} />
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Top Branch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {topFiltered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No sales data for selected filters</td></tr>
              ) : topFiltered.map((p, i) => (
                <tr key={p.name} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-400 font-medium">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{p.name}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-sm font-bold rounded-lg">{p.quantity.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-800">{(p.revenue || 0).toLocaleString()} K</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.topBranch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Production vs Sales ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-900">Production vs Sales</h3>
          </div>
          <div className="relative w-44">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <Input placeholder="Search..." value={prodSearch} onChange={e => setProdSearch(e.target.value)} className="pl-8 h-8 text-sm" />
          </div>
        </div>
        {prodFiltered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <Package className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No production records for this date</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <SortableTh label="Product" column="name" sortCol={prodSort.col} sortDir={prodSort.dir} onSort={handleProdSort} />
                  <SortableTh label="Produced" column="produced" sortCol={prodSort.col} sortDir={prodSort.dir} onSort={handleProdSort} />
                  <SortableTh label="Sold" column="sold" sortCol={prodSort.col} sortDir={prodSort.dir} onSort={handleProdSort} />
                  <SortableTh label="Remaining" column="remaining" sortCol={prodSort.col} sortDir={prodSort.dir} onSort={handleProdSort} />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {prodFiltered.map(p => {
                  const pct = p.produced > 0 ? p.remaining / p.produced : 1;
                  const isLow = pct < 0.2 && p.produced > 0;
                  const isNeg = p.remaining < 0;
                  return (
                    <tr key={p.name} className={`transition-colors ${isNeg ? 'bg-red-50 hover:bg-red-100' : isLow ? 'bg-amber-50 hover:bg-amber-100' : 'hover:bg-gray-50'}`}>
                      <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{p.produced}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{p.sold}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`font-semibold text-sm ${isNeg ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-green-600'}`}>
                            {p.remaining}
                          </span>
                          {(isLow || isNeg) && (
                            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${isNeg ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                              {isNeg ? 'Oversold' : 'Low'}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Low Selling Products ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <h3 className="font-bold text-gray-900">Low Selling Products</h3>
            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">&lt; 5 units</span>
          </div>
          <div className="relative w-44">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <Input placeholder="Search..." value={lowSearch} onChange={e => setLowSearch(e.target.value)} className="pl-8 h-8 text-sm" />
          </div>
        </div>
        {lowSellingData.length === 0 ? (
          <div className="p-8 text-center text-gray-400">All products selling well today!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sold</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lowSellingData.map(p => (
                  <tr key={p.name} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-semibold ${p.quantity === 0 ? 'text-red-500' : 'text-amber-600'}`}>
                        {p.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{p.stock > 0 ? p.stock : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}