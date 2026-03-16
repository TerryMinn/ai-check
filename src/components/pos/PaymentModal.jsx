import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'cash',      label: 'ငွေသား',   source: 'walkin'    },
  { id: 'kpay',      label: 'KPay',      source: 'walkin'    },
  { id: 'foodpanda', label: 'Foodpanda', source: 'foodpanda' },
  { id: 'grab',      label: 'Grab',      source: 'grab'      },
];

export default function PaymentModal({ total, settings, onConfirm, onCancel, isProcessing }) {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [platformOrderId, setPlatformOrderId] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const isDelivery = selectedPayment === 'foodpanda' || selectedPayment === 'grab';
  const commissionRate = selectedPayment === 'foodpanda'
    ? (settings?.foodpanda_commission ?? 18)
    : selectedPayment === 'grab'
      ? (settings?.grab_commission ?? 20)
      : 0;
  const commissionAmount = isDelivery ? Math.round(total * commissionRate / 100) : 0;
  const netRevenue = total - commissionAmount;

  const handleConfirm = async () => {
    if (!selectedPayment || isProcessing) return;
    const method = PAYMENT_METHODS.find(m => m.id === selectedPayment);
    await onConfirm({
      paymentMethod: selectedPayment,
      orderSource: method.source,
      commissionRate: isDelivery ? commissionRate : 0,
      platformOrderId: platformOrderId.trim() || null,
    });
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setSelectedPayment(null);
      setPlatformOrderId('');
      onCancel();
    }, 1600);
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl p-10 flex flex-col items-center gap-4 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-9 h-9 text-green-500" />
          </div>
          <p className="text-xl font-bold text-gray-800">အောင်မြင်ပါသည်!</p>
          <p className="text-2xl font-bold text-amber-600">{total.toLocaleString()} Ks</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        {/* Header — Total */}
        <div className="px-6 pt-6 pb-5 border-b border-gray-100 relative">
          <button
            onClick={onCancel}
            className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Order Total</p>
          <p className="text-4xl font-bold text-gray-900">{total.toLocaleString()} Ks</p>
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* Payment Method */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">ငွေပေးချေမှုနည်းလမ်း</p>
            <div className="grid grid-cols-4 gap-2">
              {PAYMENT_METHODS.map(method => (
                <button
                  key={method.id}
                  onClick={() => setSelectedPayment(prev => prev === method.id ? null : method.id)}
                  className={`py-3.5 rounded-xl text-sm font-semibold border transition-all ${
                    selectedPayment === method.id
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-amber-300 hover:text-amber-600'
                  }`}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* Commission Preview for delivery */}
          {isDelivery && total > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm space-y-2">
              <div className="flex justify-between text-gray-500">
                <span>{selectedPayment === 'grab' ? 'Grab' : 'Foodpanda'} Commission ({commissionRate}%)</span>
                <span className="text-red-500 font-medium">−{commissionAmount.toLocaleString()} Ks</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-800 pt-1.5 border-t border-gray-200">
                <span>Net Revenue</span>
                <span>{netRevenue.toLocaleString()} Ks</span>
              </div>
            </div>
          )}

          {/* Optional Reference */}
          {isDelivery && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Order Reference <span className="normal-case font-normal text-gray-400">(optional)</span></p>
              <input
                type="text"
                placeholder={`${selectedPayment === 'grab' ? 'Grab' : 'Foodpanda'} Order ID`}
                value={platformOrderId}
                onChange={e => setPlatformOrderId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 placeholder-gray-400"
              />
            </div>
          )}

        </div>

        {/* Footer Buttons */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            ပယ်ဖျက်
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedPayment || isProcessing}
            className="flex-2 flex-grow-[2] py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors"
          >
            {isProcessing ? 'စစ်ဆေးနေသည်...' : 'Complete Order'}
          </button>
        </div>

      </div>
    </div>
  );
}