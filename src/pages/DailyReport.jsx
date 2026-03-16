import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import moment from 'moment';
import ExportButton from '@/components/shared/ExportButton';
import { exportSalesReport, exportDailyBranchReport } from '@/components/shared/exportUtils';
import DailySummaryCards from '@/components/reports/DailySummaryCards';
import PaymentBreakdownSummary from '@/components/reports/PaymentBreakdownSummary';
import BranchComparisonTable from '@/components/reports/BranchComparisonTable';
import BranchCharts from '@/components/reports/BranchCharts';
import ShopCard from '@/components/reports/ShopCard';
import DailyFilterBar from '@/components/reports/DailyFilterBar';
import ProductPerformanceAnalytics from '@/components/reports/ProductPerformanceAnalytics';

export default function DailyReport() {
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [selectedShop, setSelectedShop] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState('all');
  const [selectedOrderType, setSelectedOrderType] = useState('all');
  const [reconTarget, setReconTarget] = useState(null);
  const [actualCash, setActualCash] = useState('');
  const [notes, setNotes] = useState('');

  const queryClient = useQueryClient();

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.filter({ is_active: true }),
  });
  const { data: orders = [] } = useQuery({
    queryKey: ['orders-report'],
    queryFn: () => base44.entities.Order.list('-created_date', 1000),
  });
  const { data: dailyReports = [] } = useQuery({
    queryKey: ['daily-reports'],
    queryFn: () => base44.entities.DailyReport.list('-report_date', 100),
  });
  const { data: productions = [] } = useQuery({
    queryKey: ['productions'],
    queryFn: () => base44.entities.Production.list('-production_date', 500),
  });
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
  });
  const { data: inventory = [] } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => base44.entities.Inventory.list(),
  });

  // ── All filtered orders ───────────────────────────────────────────────────
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const d = moment(o.created_date).format('YYYY-MM-DD');
      const matchesType = selectedOrderType === 'all' ||
        (selectedOrderType === 'walkin'
          ? o.order_source === 'walkin'
          : ['foodpanda', 'grab'].includes(o.order_source));
      return d === selectedDate
        && o.status === 'completed'
        && (selectedShop === 'all' || o.shop_id === selectedShop)
        && (selectedPayment === 'all' || o.payment_method === selectedPayment)
        && matchesType;
    });
  }, [orders, selectedDate, selectedShop, selectedPayment, selectedOrderType]);

  // ── Per-shop data (respects all filters) ─────────────────────────────────
  const shopReports = useMemo(() => {
    const shopsToProcess = selectedShop === 'all' ? shops : shops.filter(s => s.id === selectedShop);
    return shopsToProcess.map(shop => {
      const shopOrders = filteredOrders.filter(o => o.shop_id === shop.id);
      const breakdown = { cash: 0, kpay: 0, wavepay: 0, ayapay: 0, foodpanda: 0, grab: 0 };
      let walkinSales = 0, deliverySales = 0;

      shopOrders.forEach(order => {
        if (order.payment_method) {
          breakdown[order.payment_method] = (breakdown[order.payment_method] ?? 0) + (order.total ?? 0);
        }
        if (order.order_source === 'walkin') walkinSales += order.total ?? 0;
        else deliverySales += order.total ?? 0;
      });

      const totalSales = Object.values(breakdown).reduce((s, v) => s + v, 0);
      const existingReport = dailyReports.find(
        r => r.shop_id === shop.id && r.report_date === selectedDate
      );

      return { shop, shopId: shop.id, shopName: shop.name, totalSales, totalOrders: shopOrders.length, breakdown, walkinSales, deliverySales, existingReport };
    });
  }, [shops, filteredOrders, selectedShop, dailyReports, selectedDate]);

  // ── Global summary ────────────────────────────────────────────────────────
  const globalSummary = useMemo(() => {
    const base = { totalSales: 0, walkinSales: 0, deliverySales: 0, totalOrders: 0 };
    const globalBreakdown = { cash: 0, kpay: 0, wavepay: 0, ayapay: 0, foodpanda: 0, grab: 0 };
    shopReports.forEach(r => {
      base.totalSales    += r.totalSales;
      base.walkinSales   += r.walkinSales;
      base.deliverySales += r.deliverySales;
      base.totalOrders   += r.totalOrders;
      Object.keys(globalBreakdown).forEach(k => { globalBreakdown[k] += r.breakdown[k] ?? 0; });
    });
    return { ...base, breakdown: globalBreakdown };
  }, [shopReports]);

  // ── Mutations ─────────────────────────────────────────────────────────────
  const createReportMutation = useMutation({
    mutationFn: (data) => base44.entities.DailyReport.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['daily-reports'] }); setReconTarget(null); }
  });
  const updateReportMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DailyReport.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['daily-reports'] }); setReconTarget(null); }
  });

  const handleOpenReconcile = (shopData) => {
    setReconTarget(shopData);
    setActualCash(shopData.breakdown.cash.toString());
    setNotes('');
  };

  const handleSubmitReconcile = () => {
    const actualCashNum = parseFloat(actualCash) ?? 0;
    const difference = actualCashNum - reconTarget.breakdown.cash;
    const reportData = {
      shop_id: reconTarget.shop.id, report_date: selectedDate,
      total_sales: reconTarget.totalSales, total_orders: reconTarget.totalOrders,
      cash_sales: reconTarget.breakdown.cash, kpay_sales: reconTarget.breakdown.kpay,
      wavepay_sales: reconTarget.breakdown.wavepay, ayapay_sales: reconTarget.breakdown.ayapay,
      foodpanda_sales: reconTarget.breakdown.foodpanda, grab_sales: reconTarget.breakdown.grab,
      walkin_sales: reconTarget.walkinSales, delivery_sales: reconTarget.deliverySales,
      is_reconciled: true, cash_drawer_actual: actualCashNum, cash_difference: difference, notes,
    };
    if (reconTarget.existingReport) {
      updateReportMutation.mutate({ id: reconTarget.existingReport.id, data: reportData });
    } else {
      createReportMutation.mutate(reportData);
    }
  };

  const shopMap = useMemo(() =>
    shops.reduce((acc, s) => { acc[s.id] = s.name; return acc; }, {}), [shops]);

  const dailyExports = useMemo(() => [
    { label: 'Branch Summary', onExport: (fmt) => exportDailyBranchReport(shopReports, selectedDate, fmt) },
    { label: 'Order Details', onExport: (fmt) => exportSalesReport(filteredOrders, shopMap, selectedDate, fmt) },
  ], [shopReports, filteredOrders, selectedDate, shopMap]);

  const diffNum    = parseFloat(actualCash) - (reconTarget?.breakdown.cash ?? 0);
  const diffIsZero = actualCash !== '' && diffNum === 0;
  const diffIsValid = actualCash !== '';

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Daily Report</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {moment(selectedDate).format('dddd, MMMM D, YYYY')}
            </p>
          </div>
          <ExportButton exports={dailyExports} />
        </div>

        {/* ── Filter Bar ── */}
        <DailyFilterBar
          selectedDate={selectedDate}
          selectedShop={selectedShop}
          selectedPayment={selectedPayment}
          selectedOrderType={selectedOrderType}
          shops={shops}
          onDateChange={setSelectedDate}
          onShopChange={setSelectedShop}
          onPaymentChange={setSelectedPayment}
          onOrderTypeChange={setSelectedOrderType}
        />

        {/* ── 1. Daily Summary ── */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Daily Summary</h2>
          <DailySummaryCards summary={globalSummary} />
        </section>

        {/* ── 2. Payment Breakdown ── */}
        <PaymentBreakdownSummary breakdown={globalSummary.breakdown} totalSales={globalSummary.totalSales} />

        {/* ── 3. Charts ── */}
        <BranchCharts shopReports={shopReports} breakdown={globalSummary.breakdown} />

        {/* ── 4. Branch Comparison ── */}
        <BranchComparisonTable shopReports={shopReports} />

        {/* ── 5. Shop Reconciliation ── */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Shop Reconciliation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {shopReports.map(shopData => (
              <ShopCard key={shopData.shopId} shopData={shopData} onReconcile={handleOpenReconcile} />
            ))}
          </div>
        </section>

        {/* ── 6. Product Performance Analytics ── */}
        <ProductPerformanceAnalytics
          filteredOrders={filteredOrders}
          productions={productions}
          products={products}
          inventory={inventory}
          shopMap={shopMap}
          selectedDate={selectedDate}
          selectedShop={selectedShop}
        />
      </div>

      {/* ── Reconcile Dialog ── */}
      <Dialog open={!!reconTarget} onOpenChange={(open) => !open && setReconTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reconcile Cash — {reconTarget?.shop?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 rounded-xl">
              <p className="text-xs text-amber-600 mb-0.5">Expected Cash (from system)</p>
              <p className="text-2xl font-bold text-amber-800">
                {(reconTarget?.breakdown.cash ?? 0).toLocaleString()} K
              </p>
            </div>
            <div>
              <Label>Actual Cash in Drawer</Label>
              <Input type="number" value={actualCash} onChange={e => setActualCash(e.target.value)} placeholder="0" className="mt-1" />
            </div>
            {diffIsValid && (
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${diffIsZero ? 'bg-green-50' : diffNum > 0 ? 'bg-blue-50' : 'bg-red-50'}`}>
                {diffIsZero
                  ? <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  : <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />}
                <div className="flex-1 flex items-center justify-between text-sm">
                  <span className={diffIsZero ? 'text-green-700' : diffNum > 0 ? 'text-blue-700' : 'text-red-700'}>
                    {diffIsZero ? 'Balanced!' : diffNum > 0 ? 'Over' : 'Short'}
                  </span>
                  <span className={`font-bold ${diffIsZero ? 'text-green-700' : diffNum > 0 ? 'text-blue-700' : 'text-red-700'}`}>
                    {diffNum > 0 ? '+' : ''}{diffNum.toLocaleString()} K
                  </span>
                </div>
              </div>
            )}
            <div>
              <Label>Notes (optional)</Label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="မှတ်ချက်..." className="mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReconTarget(null)}>Cancel</Button>
            <Button
              onClick={handleSubmitReconcile}
              disabled={!diffIsValid || createReportMutation.isPending || updateReportMutation.isPending}
              className="bg-gradient-to-r from-amber-500 to-orange-500"
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}