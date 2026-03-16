import React, { useState, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, AlertTriangle, TrendingDown, Package, CheckCircle, Plus, Pencil, X } from 'lucide-react';

export default function Inventory() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedShopId, setSelectedShopId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editingItem, setEditingItem] = useState(null);
  const [editQty, setEditQty] = useState('');
  const [editThreshold, setEditThreshold] = useState('');

  const { data: shops = [] } = useQuery({ queryKey: ['shops'], queryFn: () => base44.entities.Shop.list() });
  const { data: products = [] } = useQuery({ queryKey: ['products-active'], queryFn: () => base44.entities.Product.filter({ is_active: true }) });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: () => base44.entities.Category.filter({ is_active: true }) });
  const { data: inventory = [], isLoading } = useQuery({ queryKey: ['inventory'], queryFn: () => base44.entities.Inventory.list() });

  useEffect(() => {
    if (shops.length > 0 && !selectedShopId) setSelectedShopId(shops[0].id);
  }, [shops]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Inventory.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inventory'] }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Inventory.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inventory'] }),
  });

  const rows = useMemo(() => {
    return products
      .filter(p => {
        const catMatch = selectedCategory === 'all' || p.category_id === selectedCategory;
        const searchMatch = !search || p.name.toLowerCase().includes(search.toLowerCase());
        return catMatch && searchMatch;
      })
      .map(p => {
        const inv = inventory.find(i => i.product_id === p.id && (!selectedShopId || i.shop_id === selectedShopId));
        const qty = inv?.quantity ?? 0;
        const threshold = inv?.low_stock_threshold ?? 10;
        const status = qty <= 0 ? 'out' : qty <= threshold ? 'low' : 'ok';
        const cat = categories.find(c => c.id === p.category_id);
        return { ...p, inv, qty, threshold, status, catName: cat?.name || '—' };
      });
  }, [products, inventory, selectedShopId, selectedCategory, search, categories]);

  const summary = useMemo(() => ({
    total: rows.length,
    ok: rows.filter(r => r.status === 'ok').length,
    low: rows.filter(r => r.status === 'low').length,
    out: rows.filter(r => r.status === 'out').length,
  }), [rows]);

  const handleEdit = (row) => {
    setEditingItem(row);
    setEditQty(String(row.qty));
    setEditThreshold(String(row.threshold));
  };

  const handleSave = async () => {
    const qty = parseInt(editQty) || 0;
    const threshold = parseInt(editThreshold) || 10;
    if (editingItem.inv) {
      await updateMutation.mutateAsync({ id: editingItem.inv.id, data: { quantity: qty, low_stock_threshold: threshold } });
    } else {
      await createMutation.mutateAsync({ product_id: editingItem.id, shop_id: selectedShopId, quantity: qty, low_stock_threshold: threshold });
    }
    setEditingItem(null);
  };

  const statusBadge = (status) => {
    if (status === 'out') return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700"><X className="w-3 h-3" />Out</span>;
    if (status === 'low') return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700"><AlertTriangle className="w-3 h-3" />Low</span>;
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700"><CheckCircle className="w-3 h-3" />OK</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-lg font-semibold text-gray-900">Inventory</h1>
        <p className="text-sm text-gray-500 mt-0.5">Current stock levels across all products</p>
      </div>

      {/* Summary */}
      <div className="px-6 pt-4 pb-2 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Products', value: summary.total, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Healthy Stock', value: summary.ok, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Low Stock', value: summary.low, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Out of Stock', value: summary.out, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} rounded-xl px-4 py-3`}>
            <p className="text-xs text-gray-500 font-medium">{c.label}</p>
            <p className={`text-2xl font-bold mt-0.5 ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="px-6 py-3 flex flex-wrap gap-3 items-center bg-white border-b border-gray-100">
        <select
          value={selectedShopId}
          onChange={e => setSelectedShopId(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
        >
          {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="flex gap-1.5 flex-wrap">
          <button onClick={() => setSelectedCategory('all')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCategory === 'all' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All</button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCategory === cat.id ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat.name}</button>
          ))}
        </div>
        <div className="relative ml-auto">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search product..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 w-48" />
        </div>
      </div>

      {/* Table */}
      <div className="px-6 pb-8 pt-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Product</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Category</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600">Qty</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Threshold</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr><td colSpan={6} className="py-12 text-center text-gray-400">Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-gray-400">No products found</td></tr>
              ) : rows.map(row => (
                <tr key={row.id} className={`hover:bg-gray-50 transition-colors ${row.status === 'out' ? 'bg-red-50/30' : row.status === 'low' ? 'bg-amber-50/30' : ''}`}>
                  <td className="px-5 py-3.5 font-medium text-gray-800">{row.name}</td>
                  <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell text-xs">{row.catName}</td>
                  <td className="px-5 py-3.5 text-right font-semibold text-gray-800">{row.qty}</td>
                  <td className="px-5 py-3.5 text-right text-gray-400 hidden md:table-cell">{row.threshold}</td>
                  <td className="px-5 py-3.5 text-center">{statusBadge(row.status)}</td>
                  <td className="px-5 py-3.5 text-center">
                    <button onClick={() => handleEdit(row)} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-amber-600 px-2 py-1 rounded hover:bg-amber-50 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 text-base">Edit Stock: {editingItem.name}</h2>
              <button onClick={() => setEditingItem(null)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Current Quantity</label>
                <input type="number" min="0" value={editQty} onChange={e => setEditQty(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Low Stock Threshold</label>
                <input type="number" min="0" value={editThreshold} onChange={e => setEditThreshold(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-300" />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setEditingItem(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                <button onClick={handleSave} disabled={updateMutation.isPending || createMutation.isPending}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-semibold transition-colors">
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}