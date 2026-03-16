import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';

const PAYMENT_COLORS = {
  cash:      '#10b981',
  kpay:      '#3b82f6',
  wavepay:   '#eab308',
  ayapay:    '#ef4444',
  foodpanda: '#ec4899',
  grab:      '#06b6d4',
};

const PAYMENT_LABELS = {
  cash: 'Cash', kpay: 'KPay', wavepay: 'Wave Pay',
  ayapay: 'AYA Pay', foodpanda: 'Foodpanda', grab: 'Grab',
};

const BAR_COLORS = ['#f59e0b', '#f97316', '#fb923c', '#fbbf24'];

export default function BranchCharts({ shopReports, breakdown }) {
  const barData = shopReports.map((r, i) => ({
    name: r.shopName.replace('Shop ', ''),
    sales: r.totalSales,
    fill: BAR_COLORS[i % BAR_COLORS.length],
  }));

  const pieData = Object.entries(breakdown)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: PAYMENT_LABELS[key] || key,
      value,
      fill: PAYMENT_COLORS[key] || '#9ca3af',
    }));

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3 text-sm">
        <p className="font-bold text-gray-800">{payload[0].payload.name}</p>
        <p className="text-amber-600">{(payload[0].value || 0).toLocaleString()} K</p>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-bold text-gray-800 mb-4">Sales by Branch</h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 13, fill: '#6b7280' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                width={42}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fef3c7', radius: 8 }} />
              <Bar dataKey="sales" radius={[8, 8, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-bold text-gray-800 mb-4">Payment Distribution</h2>
        {pieData.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-gray-400 text-sm">
            ဒေတာမရှိပါ
          </div>
        ) : (
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="40%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value.toLocaleString()} K`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}
                />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span style={{ fontSize: 12, color: '#4b5563' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}