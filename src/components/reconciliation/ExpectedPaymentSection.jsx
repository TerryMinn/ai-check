import React from 'react';
import { Banknote, Smartphone, Truck } from 'lucide-react';

export default function ExpectedPaymentSection({ cashExpected, kpayExpected, deliveryNetExpected }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">မျှော်မှန်းငွေပမာဏ — Expected Payments</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <Banknote className="w-5 h-5 text-green-600 mx-auto mb-1" />
          <p className="text-xs text-gray-500 mb-1">Expected Cash</p>
          <p className="text-lg font-bold text-green-700">{cashExpected.toLocaleString()} Ks</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <Smartphone className="w-5 h-5 text-blue-600 mx-auto mb-1" />
          <p className="text-xs text-gray-500 mb-1">Expected KPay</p>
          <p className="text-lg font-bold text-blue-700">{kpayExpected.toLocaleString()} Ks</p>
        </div>
        <div className="bg-orange-50 rounded-lg p-4 text-center">
          <Truck className="w-5 h-5 text-orange-500 mx-auto mb-1" />
          <p className="text-xs text-gray-500 mb-1">Expected Delivery (Net)</p>
          <p className="text-lg font-bold text-orange-700">{deliveryNetExpected.toLocaleString()} Ks</p>
        </div>
      </div>
    </div>
  );
}