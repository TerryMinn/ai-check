import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = {
  cash: '#10b981',
  kpay: '#3b82f6',
  wavepay: '#eab308',
  ayapay: '#ef4444',
  foodpanda: '#ec4899',
  grab: '#06b6d4'
};

const LABELS = {
  cash: 'ငွေသား',
  kpay: 'KPay',
  wavepay: 'Wave Pay',
  ayapay: 'AYA Pay',
  foodpanda: 'Foodpanda',
  grab: 'Grab'
};

export default function PaymentBreakdown({ data }) {
  const chartData = Object.entries(data)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: LABELS[key] || key,
      value,
      color: COLORS[key] || '#6b7280'
    }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-900 mb-4">ငွေပေးချေမှု အမျိုးအစားများ</h3>
      
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => `${value.toLocaleString()} K`}
              contentStyle={{ borderRadius: '12px', border: 'none' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 space-y-2">
        {chartData.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-gray-600">{item.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium">{item.value.toLocaleString()} K</span>
              <span className="text-gray-400 text-xs">
                ({((item.value / total) * 100).toFixed(1)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}