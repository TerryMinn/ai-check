import React from 'react';

export default function DeliverySection({ grabGross, grabCommRate, fpGross, fpCommRate }) {
  const grabComm = Math.round(grabGross * grabCommRate / 100);
  const grabNet = grabGross - grabComm;
  const fpComm = Math.round(fpGross * fpCommRate / 100);
  const fpNet = fpGross - fpComm;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Delivery Platform အကျဉ်းချုပ်</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Grab */}
        <div className="border border-gray-100 rounded-lg p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Grab Orders</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Gross Sales</span>
              <span className="font-medium text-gray-800">{grabGross.toLocaleString()} Ks</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Commission ({grabCommRate}%)</span>
              <span className="font-medium text-red-600">-{grabComm.toLocaleString()} Ks</span>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-2">
              <span className="font-semibold text-gray-700">Net Revenue</span>
              <span className="font-bold text-gray-900">{grabNet.toLocaleString()} Ks</span>
            </div>
          </div>
        </div>

        {/* Foodpanda */}
        <div className="border border-gray-100 rounded-lg p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Foodpanda Orders</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Gross Sales</span>
              <span className="font-medium text-gray-800">{fpGross.toLocaleString()} Ks</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Commission ({fpCommRate}%)</span>
              <span className="font-medium text-red-600">-{fpComm.toLocaleString()} Ks</span>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-2">
              <span className="font-semibold text-gray-700">Net Revenue</span>
              <span className="font-bold text-gray-900">{fpNet.toLocaleString()} Ks</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}