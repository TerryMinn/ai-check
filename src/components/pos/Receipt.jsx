import React from 'react';
import moment from 'moment';

const paymentLabels = {
  cash: 'ငွေသား',
  kpay: 'KPay',
  foodpanda: 'Foodpanda',
  grab: 'Grab',
};

export default function Receipt({ order, shop, onPrint, onClose }) {
  const isDelivery = order.commission_rate > 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Receipt Content */}
        <div id="receipt-content" className="p-6 font-mono text-sm">
          <div className="text-center border-b-2 border-dashed pb-4 mb-4">
            <h1 className="text-xl font-bold">ရွှေဗလီ ဒိန်ချဉ်</h1>
            <p className="text-gray-600 text-xs mt-0.5">{shop?.name || ''}</p>
          </div>

          <div className="border-b-2 border-dashed pb-3 mb-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Order #</span>
              <span className="font-bold">{order.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date</span>
              <span>{moment(order.created_date).format('YYYY-MM-DD HH:mm')}</span>
            </div>
          </div>

          <div className="border-b-2 border-dashed pb-3 mb-3">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between mb-1.5 text-xs">
                <div className="flex-1 pr-2">
                  <span>{item.name}</span>
                  <span className="text-gray-400 ml-1">x{item.quantity}</span>
                </div>
                <span>{item.subtotal?.toLocaleString()} Ks</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 mb-4 text-xs">
            {order.discount > 0 && (
              <div className="flex justify-between text-gray-500">
                <span>Discount</span>
                <span>-{order.discount?.toLocaleString()} Ks</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base border-t border-dashed pt-2 mt-2">
              <span>TOTAL</span>
              <span>{order.total?.toLocaleString()} Ks</span>
            </div>
            {isDelivery && (
              <>
                <div className="flex justify-between text-gray-500">
                  <span>Commission ({order.commission_rate}%)</span>
                  <span className="text-red-500">-{order.commission_amount?.toLocaleString()} Ks</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-700">
                  <span>Net Revenue</span>
                  <span>{order.net_revenue?.toLocaleString()} Ks</span>
                </div>
              </>
            )}
          </div>

          <div className="text-center border-t-2 border-dashed pt-3 text-xs space-y-0.5">
            <p>Payment: <span className="font-semibold">{paymentLabels[order.payment_method]}</span></p>
            {order.platform_order_id && (
              <p className="text-gray-500">Ref: {order.platform_order_id}</p>
            )}
            <p className="text-gray-400 mt-2">ကျေးဇူးတင်ပါသည်!</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-gray-50 border-t flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            ပိတ်မည်
          </button>
          <button
            onClick={onPrint}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors"
          >
            ပရင့်ထုတ်
          </button>
        </div>
      </div>
    </div>
  );
}