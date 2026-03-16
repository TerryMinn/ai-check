import React from 'react';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { SlidersHorizontal } from 'lucide-react';

export default function DailyFilterBar({
  selectedDate, selectedShop, selectedPayment, selectedOrderType,
  shops, onDateChange, onShopChange, onPaymentChange, onOrderTypeChange
}) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-3">
        <SlidersHorizontal className="w-4 h-4 text-amber-500" />
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Filters</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Date</label>
          <Input
            type="date"
            value={selectedDate}
            onChange={e => onDateChange(e.target.value)}
            className="h-9"
          />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Shop</label>
          <Select value={selectedShop} onValueChange={onShopChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Shops</SelectItem>
              {shops.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Payment</label>
          <Select value={selectedPayment} onValueChange={onPaymentChange}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="cash">Cash</SelectItem>
              <SelectItem value="kpay">KPay</SelectItem>
              <SelectItem value="wavepay">Wave Pay</SelectItem>
              <SelectItem value="ayapay">AYA Pay</SelectItem>
              <SelectItem value="foodpanda">Foodpanda</SelectItem>
              <SelectItem value="grab">Grab</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Order Type</label>
          <Select value={selectedOrderType} onValueChange={onOrderTypeChange}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="walkin">Walk-in</SelectItem>
              <SelectItem value="delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}