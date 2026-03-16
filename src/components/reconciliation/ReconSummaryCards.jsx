import React from 'react';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export default function ReconSummaryCards({ reconciliations, shopCount }) {
  const balanced = reconciliations.filter(r => r.status === 'balanced').length;
  const issues = reconciliations.filter(r => r.status === 'cash_mismatch' || r.status === 'inventory_mismatch').length;
  const notSubmitted = shopCount - reconciliations.length;

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
            <CheckCircle className="w-4 h-4 text-green-600" />
          </div>
          <span className="text-xs font-medium text-gray-500">မှန်ကန်သောဆိုင်</span>
        </div>
        <p className="text-2xl font-bold text-green-700">{balanced}</p>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-xs font-medium text-gray-500">ပြဿနာရှိ</span>
        </div>
        <p className="text-2xl font-bold text-amber-700">{issues}</p>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
            <XCircle className="w-4 h-4 text-red-500" />
          </div>
          <span className="text-xs font-medium text-gray-500">မတင်ရသေး</span>
        </div>
        <p className="text-2xl font-bold text-red-600">{notSubmitted < 0 ? 0 : notSubmitted}</p>
      </div>
    </div>
  );
}