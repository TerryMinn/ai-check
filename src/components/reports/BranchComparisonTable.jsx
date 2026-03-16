import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export default function BranchComparisonTable({ shopReports }) {
  const [sortKey, setSortKey] = useState('totalSales');
  const [sortDir, setSortDir] = useState('desc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sorted = [...shopReports].sort((a, b) => {
    const av = a[sortKey] ?? 0;
    const bv = b[sortKey] ?? 0;
    return sortDir === 'asc' ? av - bv : bv - av;
  });

  const SortIcon = ({ col }) => (
    <span className="inline-flex flex-col ml-1 opacity-60">
      <ChevronUp className={`w-3 h-3 -mb-1 ${sortKey === col && sortDir === 'asc' ? 'opacity-100 text-amber-600' : ''}`} />
      <ChevronDown className={`w-3 h-3 ${sortKey === col && sortDir === 'desc' ? 'opacity-100 text-amber-600' : ''}`} />
    </span>
  );

  const cols = [
    { key: 'shopName',     label: 'Shop',           sortable: false, align: 'left' },
    { key: 'walkinSales',  label: 'Walk-in Sales',  sortable: true,  align: 'right' },
    { key: 'deliverySales',label: 'Delivery Sales', sortable: true,  align: 'right' },
    { key: 'totalSales',   label: 'Total Sales',    sortable: true,  align: 'right' },
    { key: 'totalOrders',  label: 'Orders',         sortable: true,  align: 'right' },
  ];

  const maxSales = Math.max(...sorted.map(r => r.totalSales), 1);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-5 border-b">
        <h2 className="text-base font-bold text-gray-800">Branch Performance</h2>
        <p className="text-xs text-gray-400 mt-0.5">Click column headers to sort</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              {cols.map(col => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && handleSort(col.key)}
                  className={`px-5 py-3 font-semibold text-gray-600 select-none ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  } ${col.sortable ? 'cursor-pointer hover:text-amber-600' : ''}`}
                >
                  {col.label}
                  {col.sortable && <SortIcon col={col.key} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.map((row, idx) => (
              <tr key={row.shopId} className="hover:bg-amber-50/40 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{row.shopName}</p>
                      <div className="w-24 h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                          style={{ width: `${(row.totalSales / maxSales) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-right font-medium text-blue-600">{row.walkinSales.toLocaleString()} K</td>
                <td className="px-5 py-4 text-right font-medium text-pink-600">{row.deliverySales.toLocaleString()} K</td>
                <td className="px-5 py-4 text-right font-bold text-gray-900">{row.totalSales.toLocaleString()} K</td>
                <td className="px-5 py-4 text-right">
                  <span className="inline-flex items-center justify-center w-10 h-7 bg-amber-100 text-amber-700 rounded-lg font-bold text-sm">
                    {row.totalOrders}
                  </span>
                </td>
              </tr>
            ))}

            {sorted.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-400">
                  ဒေတာမရှိပါ
                </td>
              </tr>
            )}
          </tbody>

          {/* Totals row */}
          {sorted.length > 0 && (
            <tfoot>
              <tr className="bg-amber-50 border-t-2 border-amber-100 font-bold">
                <td className="px-5 py-3 text-gray-700">Total</td>
                <td className="px-5 py-3 text-right text-blue-700">
                  {sorted.reduce((s, r) => s + r.walkinSales, 0).toLocaleString()} K
                </td>
                <td className="px-5 py-3 text-right text-pink-700">
                  {sorted.reduce((s, r) => s + r.deliverySales, 0).toLocaleString()} K
                </td>
                <td className="px-5 py-3 text-right text-gray-900">
                  {sorted.reduce((s, r) => s + r.totalSales, 0).toLocaleString()} K
                </td>
                <td className="px-5 py-3 text-right text-amber-700">
                  {sorted.reduce((s, r) => s + r.totalOrders, 0)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}