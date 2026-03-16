import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import moment from 'moment';
import { ClipboardCheck } from 'lucide-react';

import ReconFilterBar from '@/components/reconciliation/ReconFilterBar';
import ReconSummaryCards from '@/components/reconciliation/ReconSummaryCards';
import ReconShopCard from '@/components/reconciliation/ReconShopCard';

export default function DailyReconciliation() {
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [selectedShop, setSelectedShop] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.filter({ is_active: true }),
  });

  const { data: reconciliations = [] } = useQuery({
    queryKey: ['reconciliations', selectedDate],
    queryFn: () => base44.entities.Reconciliation.filter({ recon_date: selectedDate }),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders-recon', selectedDate],
    queryFn: () => base44.entities.Order.list('-created_date', 1000),
  });

  const { data: settingsList = [] } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => base44.entities.AppSettings.list(),
  });
  const settings = settingsList[0] || { grab_commission: 20, foodpanda_commission: 18 };

  // Build per-shop data from orders
  const shopDataMap = useMemo(() => {
    const map = {};
    const dateOrders = orders.filter(o =>
      moment(o.created_date).format('YYYY-MM-DD') === selectedDate && o.status === 'completed'
    );

    shops.forEach(shop => {
      const shopOrders = dateOrders.filter(o => o.shop_id === shop.id);
      const totalSales = shopOrders.reduce((s, o) => s + (o.total || 0), 0);
      const cashSales = shopOrders.filter(o => o.payment_method === 'cash').reduce((s, o) => s + (o.total || 0), 0);
      const kpaySales = shopOrders.filter(o => o.payment_method === 'kpay').reduce((s, o) => s + (o.total || 0), 0);
      const grabGross = shopOrders.filter(o => o.payment_method === 'grab').reduce((s, o) => s + (o.total || 0), 0);
      const fpGross = shopOrders.filter(o => o.payment_method === 'foodpanda').reduce((s, o) => s + (o.total || 0), 0);
      const grabComm = Math.round(grabGross * (settings.grab_commission || 20) / 100);
      const fpComm = Math.round(fpGross * (settings.foodpanda_commission || 18) / 100);

      map[shop.id] = {
        total_sales: totalSales,
        total_orders: shopOrders.length,
        cash_expected: cashSales,
        kpay_expected: kpaySales,
        grab_gross: grabGross,
        grab_commission_amount: grabComm,
        grab_net: grabGross - grabComm,
        foodpanda_gross: fpGross,
        foodpanda_commission_amount: fpComm,
        foodpanda_net: fpGross - fpComm,
        delivery_expected_net: (grabGross - grabComm) + (fpGross - fpComm),
      };
    });
    return map;
  }, [shops, orders, selectedDate, settings]);

  // Merge reconciliation records with computed data
  const shopCards = useMemo(() => {
    return shops
      .filter(s => selectedShop === 'all' || s.id === selectedShop)
      .map(shop => {
        const recon = reconciliations.find(r => r.shop_id === shop.id);
        const computed = shopDataMap[shop.id] || {};
        // If no reconciliation record, use computed data as preview
        const data = recon || { ...computed, status: 'not_submitted' };
        return { shop, reconData: data, hasRecord: !!recon };
      })
      .filter(item => {
        if (selectedStatus === 'all') return true;
        return item.reconData.status === selectedStatus;
      });
  }, [shops, reconciliations, shopDataMap, selectedShop, selectedStatus]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">နေ့စဉ်စာရင်းစစ်</h1>
            <p className="text-xs text-gray-500">Daily Reconciliation — {moment(selectedDate).format('MMMM D, YYYY')}</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-5 space-y-5 max-w-7xl mx-auto">
        {/* Filters */}
        <ReconFilterBar
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          selectedShop={selectedShop}
          onShopChange={setSelectedShop}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          shops={shops}
        />

        {/* Summary */}
        <ReconSummaryCards reconciliations={reconciliations} shopCount={shops.length} />

        {/* Shop Cards Grid */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">ဆိုင်ခွဲအခြေအနေ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {shopCards.map(({ shop, reconData }) => (
              <Link key={shop.id} to={createPageUrl(`ReconciliationDetail?shop_id=${shop.id}&date=${selectedDate}`)}>
                <ReconShopCard shop={shop} reconData={reconData} onClick={() => {}} />
              </Link>
            ))}
            {shopCards.length === 0 && (
              <div className="col-span-3 text-center py-16 text-gray-400 text-sm">
                စစ်ထုတ်မှုနှင့်ကိုက်ညီသောဆိုင်မရှိပါ
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}