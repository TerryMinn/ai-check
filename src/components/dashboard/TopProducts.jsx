import React from 'react';
import { motion } from 'framer-motion';

export default function TopProducts({ products }) {
  const maxQuantity = Math.max(...products.map(p => p.quantity), 1);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-900 mb-4">ရောင်းအားအကောင်းဆုံးများ</h3>
      
      <div className="space-y-4">
        {products.slice(0, 5).map((product, idx) => (
          <div key={idx} className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm">
              {idx + 1}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-gray-800">{product.name}</span>
                <span className="text-sm text-gray-500">{product.quantity} sold</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(product.quantity / maxQuantity) * 100}%` }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                />
              </div>
            </div>
          </div>
        ))}

        {products.length === 0 && (
          <p className="text-gray-400 text-center py-8">ယနေ့ ရောင်းချမှုမရှိသေးပါ</p>
        )}
      </div>
    </div>
  );
}