import React, { useState, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import moment from 'moment';
import { ArrowLeft, Save, CheckCircle } from 'lucide-react';

import SalesSummarySection from '@/components/reconciliation/SalesSummarySection';
import DeliverySection from '@/components/reconciliation/DeliverySection';
import ExpectedPaymentSection from '@/components/reconciliation/ExpectedPaymentSection';
import CashEntrySection from '@/components/reconciliation/CashEntrySection';
import InventoryReconSection from '@/components/reconciliation/InventoryReconSection';
import WasteEntrySection from '@/components/reconciliation/WasteEntrySection';
import FinalStatusSection from '@/components/reconciliation/FinalStatusSection';

export default function ReconciliationDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const shopId = urlParams.get('shop_id');
  const reconDate = urlParams.get('date') || moment().format('YYYY-MM-DD');

  const queryClient = useQueryClient();

  const [cashActual, setCashActual] = useState('');
  const [kpayActual, setKpayActual] = useState('');
  const [actualRemaining, setActualRemaining] = useState('');
  const [wasteQty, setWasteQty] = useState('');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.filter({ is_active: true }),
  });
  const shop = shops.find(s => s.id === shopId);

  const { data: orders = [] } = useQuery({
    queryKey: ['orders-recon-detail', shopId, reconDate],
    queryFn: () => base44.entities.Order.list('-created_date', 1000),
  });

  const { data: settingsList = [] } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => base44.entities.AppSettings.list(),
  });
  const settings = settingsList[0] || { grab_commission: 20, foodpanda_commission: 18 };

  const { data: dailyStocks = [] } = useQuery({
    queryKey: ['daily-stocks-recon', shopId, reconDate],
    queryFn: () => base44.entities.DailyStock.filter({ stock_date: reconDate }),
  });

  const { data: reconciliations = [] } = useQuery({
    queryKey: ['reconciliation-existing', shopId, reconDate],
    queryFn: () => base44.entities.Reconciliation.filter({ shop_id: shopId, recon_date: reconDate }),
  });

  const existingRecon = reconciliations[0] || null;

  // Pre-fill from existing record
  React.useEffect(() => {
    if (existingRecon) {
      setCashActual(existingRecon.cash_actual != null ? String(existingRecon.cash_actual) : '');
      setKpayActual(existingRecon.kpay_actual != null ? String(existingRecon.kpay_actual) : '');
      setActualRemaining(existingRecon.inventory_actual != null ? String(existingRecon.inventory_actual) : '');
      setWasteQty(existingRecon.waste_quantity ? String(existingRecon.waste_quantity) : '');
      setNotes(existingRecon.notes || '');
    }
  }, [existingRecon]);

  // Filter orders for this shop/date
  const shopOrders = useMemo(() => {
    return orders.filter(o =>
      o.shop_id === shopId &&
      moment(o.created_date).format('YYYY-MM-DD') === reconDate &&
      o.status === 'completed'
    );
  }, [orders, shopId, reconDate]);

  // Sales breakdown
  const salesData = useMemo(() => {
    const cashSales = shopOrders.filter(o => o.payment_method === 'cash').reduce((s, o) => s + (o.total || 0), 0);
    const kpaySales = shopOrders.filter(o => o.payment_method === 'kpay').reduce((s, o) => s + (o.total || 0), 0);
    const grabGross = shopOrders.filter(o => o.payment_method === 'grab').reduce((s, o) => s + (o.total || 0), 0);
    const fpGross = shopOrders.filter(o => o.payment_method === 'foodpanda').reduce((s, o) => s + (o.total || 0), 0);
    const deliverySales = grabGross + fpGross;
    const grabCommRate = settings.grab_commission || 20;
    const fpCommRate = settings.foodpanda_commission || 18;
    const grabComm = Math.round(grabGross * grabCommRate / 100);
    const fpComm = Math.round(fpGross * fpCommRate / 100);
    const deliveryNetExpected = (grabGross - grabComm) + (fpGross - fpComm);

    return { cashSales, kpaySales, deliverySales, grabGross, fpGross, grabCommRate, fpCommRate, grabComm, fpComm, deliveryNetExpected };
  }, [shopOrders, settings]);

  // Inventory calculations
  const inventoryData = useMemo(() => {
    const shopStocks = dailyStocks.filter(s => s.shop_id === shopId);
    const openingStock = shopStocks.reduce((s, st) => s + (st.stock_input || 0), 0);
    const soldQuantity = shopOrders.reduce((s, o) => s + (o.items || []).reduce((si, item) => si + (item.quantity || 0), 0), 0);
    const expectedRemaining = openingStock - soldQuantity;
    return { openingStock, soldQuantity, expectedRemaining };
  }, [dailyStocks, shopOrders, shopId]);

  // Compute status
  const computedStatus = useMemo(() => {
    const hasCash = cashActual !== '';
    const hasKpay = kpayActual !== '';
    const hasInv = actualRemaining !== '';
    if (!hasCash && !hasKpay && !hasInv) return 'not_submitted';

    const cashDiff = hasCash ? (parseFloat(cashActual) || 0) - salesData.cashSales : 0;
    const kpayDiff = hasKpay ? (parseFloat(kpayActual) || 0) - salesData.kpaySales : 0;
    const waste = parseInt(wasteQty) || 0;
    const invActual = hasInv ? parseInt(actualRemaining) || 0 : inventoryData.expectedRemaining;
    const adjustedExpected = inventoryData.expectedRemaining - waste;
    const invDiff = invActual - adjustedExpected;

    if (cashDiff !== 0 || kpayDiff !== 0) return 'cash_mismatch';
    if (invDiff !== 0) return 'inventory_mismatch';
    return 'balanced';
  }, [cashActual, kpayActual, actualRemaining, wasteQty, salesData, inventoryData]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (existingRecon) {
        return base44.entities.Reconciliation.update(existingRecon.id, data);
      }
      return base44.entities.Reconciliation.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reconciliation-existing'] });
      queryClient.invalidateQueries({ queryKey: ['reconciliations'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  });

  const handleSave = () => {
    const waste = parseInt(wasteQty) || 0;
    const grabComm = Math.round(salesData.grabGross * salesData.grabCommRate / 100);
    const fpComm = Math.round(salesData.fpGross * salesData.fpCommRate / 100);
    const totalSales = shopOrders.reduce((s, o) => s + (o.total || 0), 0);

    const data = {
      shop_id: shopId,
      recon_date: reconDate,
      total_orders: shopOrders.length,
      total_sales: totalSales,
      cash_expected: salesData.cashSales,
      kpay_expected: salesData.kpaySales,
      delivery_expected_net: salesData.deliveryNetExpected,
      grab_gross: salesData.grabGross,
      grab_commission_amount: grabComm,
      grab_net: salesData.grabGross - grabComm,
      foodpanda_gross: salesData.fpGross,
      foodpanda_commission_amount: fpComm,
      foodpanda_net: salesData.fpGross - fpComm,
      cash_actual: cashActual !== '' ? parseFloat(cashActual) || 0 : null,
      kpay_actual: kpayActual !== '' ? parseFloat(kpayActual) || 0 : null,
      cash_difference: cashActual !== '' ? (parseFloat(cashActual) || 0) - salesData.cashSales : 0,
      kpay_difference: kpayActual !== '' ? (parseFloat(kpayActual) || 0) - salesData.kpaySales : 0,
      inventory_expected: inventoryData.expectedRemaining,
      inventory_actual: actualRemaining !== '' ? parseInt(actualRemaining) || 0 : null,
      inventory_difference: actualRemaining !== '' ? (parseInt(actualRemaining) || 0) - (inventoryData.expectedRemaining - waste) : 0,
      waste_quantity: waste,
      status: computedStatus,
      notes,
    };
    saveMutation.mutate(data);
  };

  if (!shop) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={createPageUrl(`DailyReconciliation`)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{shop.name} — စာရင်းစစ်</h1>
              <p className="text-xs text-gray-500">{moment(reconDate).format('MMMM D, YYYY (dddd)')}</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
              saved ? 'bg-green-500 text-white' : 'bg-amber-500 hover:bg-amber-600 text-white'
            }`}
          >
            {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'သိမ်းပြီး!' : 'စာရင်းသိမ်းမည်'}
          </button>
        </div>
      </div>

      <div className="px-6 py-5 space-y-5 max-w-5xl mx-auto">
        {/* Section 1: Sales Summary */}
        <SalesSummarySection
          shopOrders={shopOrders}
          cashSales={salesData.cashSales}
          kpaySales={salesData.kpaySales}
          deliverySales={salesData.deliverySales}
        />

        {/* Section 2: Delivery Platform */}
        <DeliverySection
          grabGross={salesData.grabGross}
          grabCommRate={salesData.grabCommRate}
          fpGross={salesData.fpGross}
          fpCommRate={salesData.fpCommRate}
        />

        {/* Section 3: Expected Payments */}
        <ExpectedPaymentSection
          cashExpected={salesData.cashSales}
          kpayExpected={salesData.kpaySales}
          deliveryNetExpected={salesData.deliveryNetExpected}
        />

        {/* Section 4: Actual Cash Entry */}
        <CashEntrySection
          cashExpected={salesData.cashSales}
          kpayExpected={salesData.kpaySales}
          cashActual={cashActual}
          onCashActualChange={setCashActual}
          kpayActual={kpayActual}
          onKpayActualChange={setKpayActual}
        />

        {/* Section 5: Inventory Reconciliation */}
        <InventoryReconSection
          openingStock={inventoryData.openingStock}
          soldQuantity={inventoryData.soldQuantity}
          expectedRemaining={inventoryData.expectedRemaining - (parseInt(wasteQty) || 0)}
          actualRemaining={actualRemaining}
          onActualRemainingChange={setActualRemaining}
        />

        {/* Section 6: Waste Entry */}
        <WasteEntrySection
          wasteQty={wasteQty}
          onWasteQtyChange={setWasteQty}
        />

        {/* Section 7: Final Status */}
        <FinalStatusSection status={computedStatus} />

        {/* Notes */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">မှတ်ချက် — Notes</h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="မှတ်ချက်ထည့်ရန်..."
            rows={3}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 resize-none"
          />
        </div>
      </div>
    </div>
  );
}