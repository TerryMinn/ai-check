import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import moment from 'moment';
import { 
  ShoppingCart, TrendingUp, DollarSign, Package, 
  ArrowRight, AlertTriangle, ClipboardList, BarChart3,
  Store, Zap, CheckCircle, XCircle
} from 'lucide-react';
import SalesChart from '@/components/dashboard/SalesChart';
import PaymentBreakdown from '@/components/dashboard/PaymentBreakdown';
import TopProducts from '@/components/dashboard/TopProducts';

export default function Dashboard() {
  const [selectedShop, setSelectedShop] = useState('all');
  const today = moment().format('YYYY-MM-DD');
  const yesterday = moment().subtract(1, 'days').format('YYYY-MM-DD');

  const { data: shops = [] } = useQuery({ queryKey: ['shops'], queryFn: () => base44.entities.Shop.list() });
  const { data: inventory = [] } = useQuery({ queryKey: ['inventory-dashboard'], queryFn: () => base44.entities.Inventory.list() });
  const { data: products = [] } = useQuery({ queryKey: ['products-dashboard'], queryFn: () => base44.entities.Product.list() });
  const { data: orders = [] } = useQuery({ queryKey: ['orders-today'], queryFn: () => base44.entities.Order.list('-created_date', 500) });
  const { data: reconciliations = [] } = useQuery({ queryKey: ['recon-dashboard'], queryFn: () => base44.entities.Reconciliation.filter({ recon_date: today }) });

  const todayOrders = useMemo(() => orders.filter(o => {
    const d = moment(o.created_date).format('YYYY-MM-DD');
    return d === today && (selectedShop === 'all' || o.shop_id === selectedShop) && o.status === 'completed';
  }), [orders, today, selectedShop]);

  const yesterdayOrders = useMemo(() => orders.filter(o => {
    const d = moment(o.created_date).format('YYYY-MM-DD');
    return d === yesterday && (selectedShop === 'all' || o.shop_id === selectedShop) && o.status === 'completed';
  }), [orders, yesterday, selectedShop]);

  const stats = useMemo(() => {
    const totalSales = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
    const totalOrders = todayOrders.length;
    const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;
    const yesterdaySales = yesterdayOrders.reduce((s, o) => s + (o.total || 0), 0);

    const paymentBreakdown = { cash: 0, kpay: 0, wavepay: 0, ayapay: 0, foodpanda: 0, grab: 0 };
    todayOrders.forEach(o => { if (o.payment_method) paymentBreakdown[o.payment_method] = (paymentBreakdown[o.payment_method] || 0) + (o.total || 0); });

    const productSales = {};
    todayOrders.forEach(o => o.items?.forEach(item => {
      if (!productSales[item.name]) productSales[item.name] = { name: item.name, quantity: 0, revenue: 0 };
      productSales[item.name].quantity += item.quantity;
      productSales[item.name].revenue += item.subtotal;
    }));
    const topProducts = Object.values(productSales).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

    const shopSales = {};
    todayOrders.forEach(o => { shopSales[o.shop_id] = (shopSales[o.shop_id] || 0) + (o.total || 0); });

    return { totalSales, totalOrders, avgOrder, yesterdaySales, paymentBreakdown, topProducts, shopSales };
  }, [todayOrders, yesterdayOrders]);

  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = moment().subtract(6 - i, 'days');
      const dateStr = date.format('YYYY-MM-DD');
      const total = orders
        .filter(o => moment(o.created_date).format('YYYY-MM-DD') === dateStr && (selectedShop === 'all' || o.shop_id === selectedShop) && o.status === 'completed')
        .reduce((s, o) => s + (o.total || 0), 0);
      return { date: date.format('MM/DD'), total };
    });
  }, [orders, selectedShop]);

  const lowStockItems = useMemo(() => inventory.filter(inv => inv.quantity <= (inv.low_stock_threshold ?? 10))
    .map(inv => ({ ...inv, productName: products.find(p => p.id === inv.product_id)?.name || 'Unknown', shopName: shops.find(s => s.id === inv.shop_id)?.name || '—' })),
    [inventory, products, shops]);

  const salesChange = stats.yesterdaySales > 0 ? ((stats.totalSales - stats.yesterdaySales) / stats.yesterdaySales * 100).toFixed(1) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500">{moment().format('dddd, MMMM D, YYYY')}</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedShop}
              onChange={e => setSelectedShop(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
            >
              <option value="all">All Shops</option>
              {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <Link
              to={createPageUrl('POS')}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              Open POS
            </Link>
          </div>
        </div>
      </div>

      <div className="px-6 py-5 space-y-5 max-w-7xl">
        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span className="text-sm font-medium text-amber-800">
                {lowStockItems.length} product{lowStockItems.length > 1 ? 's' : ''} running low on stock
              </span>
              <div className="hidden md:flex gap-1.5 flex-wrap">
                {lowStockItems.slice(0, 4).map(item => (
                  <span key={item.id} className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">{item.productName}</span>
                ))}
                {lowStockItems.length > 4 && <span className="text-xs text-amber-600">+{lowStockItems.length - 4} more</span>}
              </div>
            </div>
            <Link to={createPageUrl('Inventory')} className="text-xs font-semibold text-amber-700 hover:text-amber-900 flex items-center gap-1 whitespace-nowrap">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Link to={createPageUrl('DailyStockInput')} className="group bg-white border border-gray-200 rounded-xl p-4 hover:border-amber-300 hover:shadow-md transition-all flex items-center gap-4">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center group-hover:bg-amber-100 transition-colors">
              <ClipboardList className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">Daily Stock Input</p>
              <p className="text-xs text-gray-400 mt-0.5">Enter today's stock quantities</p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-amber-500 transition-colors" />
          </Link>

          <Link to={createPageUrl('POS')} className="group bg-white border border-gray-200 rounded-xl p-4 hover:border-amber-300 hover:shadow-md transition-all flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
              <ShoppingCart className="w-5 h-5 text-orange-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">Point of Sale</p>
              <p className="text-xs text-gray-400 mt-0.5">Process new orders</p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-amber-500 transition-colors" />
          </Link>

          <Link to={createPageUrl('DailyReconciliation')} className="group bg-white border border-gray-200 rounded-xl p-4 hover:border-amber-300 hover:shadow-md transition-all flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <ClipboardList className="w-5 h-5 text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">Daily Reconciliation</p>
              <p className="text-xs text-gray-400 mt-0.5">Verify shop numbers</p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-amber-500 transition-colors" />
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Today's Sales",
              value: `${stats.totalSales.toLocaleString()} Ks`,
              sub: salesChange !== null ? `${salesChange > 0 ? '+' : ''}${salesChange}% vs yesterday` : 'No data yesterday',
              subColor: salesChange > 0 ? 'text-green-600' : salesChange < 0 ? 'text-red-500' : 'text-gray-400',
              icon: DollarSign, iconBg: 'bg-amber-50', iconColor: 'text-amber-600',
            },
            {
              label: 'Orders Today',
              value: stats.totalOrders,
              sub: `${yesterdayOrders.length} yesterday`,
              subColor: 'text-gray-400',
              icon: ShoppingCart, iconBg: 'bg-blue-50', iconColor: 'text-blue-500',
            },
            {
              label: 'Avg Order Value',
              value: `${Math.round(stats.avgOrder).toLocaleString()} Ks`,
              sub: 'Per transaction',
              subColor: 'text-gray-400',
              icon: TrendingUp, iconBg: 'bg-green-50', iconColor: 'text-green-600',
            },
            {
              label: 'Low Stock Items',
              value: lowStockItems.length,
              sub: lowStockItems.length > 0 ? 'Needs attention' : 'All healthy',
              subColor: lowStockItems.length > 0 ? 'text-amber-600' : 'text-green-600',
              icon: Package, iconBg: lowStockItems.length > 0 ? 'bg-amber-50' : 'bg-green-50', iconColor: lowStockItems.length > 0 ? 'text-amber-600' : 'text-green-600',
            },
          ].map(c => (
            <div key={c.label} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-gray-500">{c.label}</p>
                <div className={`w-8 h-8 ${c.iconBg} rounded-lg flex items-center justify-center`}>
                  <c.icon className={`w-4 h-4 ${c.iconColor}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{c.value}</p>
              <p className={`text-xs mt-1 ${c.subColor}`}>{c.sub}</p>
            </div>
          ))}
        </div>

        {/* Reconciliation Summary */}
        {shops.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800 text-sm">Reconciliation Status</h3>
              <Link to={createPageUrl('DailyReconciliation')} className="text-xs text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2.5">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <div>
                  <p className="text-lg font-bold text-green-700">{reconciliations.filter(r => r.status === 'balanced').length}</p>
                  <p className="text-xs text-gray-500">Balanced</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 rounded-lg px-3 py-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <div>
                  <p className="text-lg font-bold text-amber-700">{reconciliations.filter(r => r.status === 'cash_mismatch' || r.status === 'inventory_mismatch').length}</p>
                  <p className="text-xs text-gray-500">Issues</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-red-50 rounded-lg px-3 py-2.5">
                <XCircle className="w-4 h-4 text-red-500" />
                <div>
                  <p className="text-lg font-bold text-red-600">{Math.max(0, shops.length - reconciliations.length)}</p>
                  <p className="text-xs text-gray-500">Not Submitted</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 text-sm">7-Day Sales Trend</h3>
              <span className="text-xs text-gray-400">Last 7 days</span>
            </div>
            <SalesChart data={chartData} title="" />
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-800 text-sm mb-4">Payment Methods</h3>
            <PaymentBreakdown data={stats.paymentBreakdown} />
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-800 text-sm mb-4">Top Products Today</h3>
            <TopProducts products={stats.topProducts} />
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-800 text-sm mb-4">Sales by Branch</h3>
            {shops.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No branches configured</p>
            ) : (
              <div className="space-y-3">
                {shops.map(shop => {
                  const sales = stats.shopSales[shop.id] || 0;
                  const maxSales = Math.max(...Object.values(stats.shopSales), 1);
                  return (
                    <div key={shop.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-amber-100 rounded-md flex items-center justify-center">
                            <Store className="w-3 h-3 text-amber-600" />
                          </div>
                          <span className="text-sm font-medium text-gray-700">{shop.name}</span>
                        </div>
                        <span className="text-sm font-bold text-gray-800">{sales.toLocaleString()} Ks</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all duration-500"
                          style={{ width: `${(sales / maxSales) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}