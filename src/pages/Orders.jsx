import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import {
  Receipt, Search, DollarSign, ShoppingCart, Users, Bike,
  ChevronLeft, ChevronRight, Eye, ChevronUp, ChevronDown
} from 'lucide-react';
import moment from 'moment';

const ITEMS_PER_PAGE = 20;

const paymentLabels = {
  cash: 'Cash', kpay: 'KPay', wavepay: 'Wave Pay',
  ayapay: 'AYA Pay', foodpanda: 'Foodpanda', grab: 'Grab',
};
const paymentColors = {
  cash: 'bg-green-100 text-green-800', kpay: 'bg-blue-100 text-blue-800',
  wavepay: 'bg-purple-100 text-purple-800', ayapay: 'bg-pink-100 text-pink-800',
  foodpanda: 'bg-orange-100 text-orange-800', grab: 'bg-emerald-100 text-emerald-800',
};
const statusColors = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  cancelled: 'bg-red-100 text-red-800',
};

const getTypeLabel = (source) => {
  if (source === 'walkin') return 'Walk-in';
  if (source === 'foodpanda') return 'Foodpanda';
  if (source === 'grab') return 'Grab';
  return source || '—';
};
const getTypeBadge = (source) =>
  source === 'walkin' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800';

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [selectedShop, setSelectedShop] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState('all');
  const [selectedOrderType, setSelectedOrderType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sortConfig, setSortConfig] = useState({ col: 'created_date', dir: 'desc' });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
  });
  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.list(),
  });

  const shopMap = useMemo(() =>
    shops.reduce((acc, s) => { acc[s.id] = s.name; return acc; }, {}), [shops]);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesDate = moment(order.created_date).format('YYYY-MM-DD') === selectedDate;
      const matchesShop = selectedShop === 'all' || order.shop_id === selectedShop;
      const matchesPayment = selectedPayment === 'all' || order.payment_method === selectedPayment;
      const matchesType = selectedOrderType === 'all' ||
        (selectedOrderType === 'walkin'
          ? order.order_source === 'walkin'
          : ['foodpanda', 'grab'].includes(order.order_source));
      const matchesSearch = !searchTerm ||
        order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shopMap[order.shop_id]?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesDate && matchesShop && matchesPayment && matchesType && matchesSearch;
    });
  }, [orders, selectedDate, selectedShop, selectedPayment, selectedOrderType, searchTerm, shopMap]);

  const summary = useMemo(() => ({
    total: filteredOrders.length,
    revenue: filteredOrders.reduce((s, o) => s + (o.total || 0), 0),
    walkin: filteredOrders.filter(o => o.order_source === 'walkin').length,
    delivery: filteredOrders.filter(o => ['foodpanda', 'grab'].includes(o.order_source)).length,
  }), [filteredOrders]);

  const sortedOrders = useMemo(() => {
    const sorted = [...filteredOrders];
    sorted.sort((a, b) => {
      let va = sortConfig.col === 'items_count' ? (a.items?.length || 0) : a[sortConfig.col];
      let vb = sortConfig.col === 'items_count' ? (b.items?.length || 0) : b[sortConfig.col];
      if (typeof va === 'string') return sortConfig.dir === 'asc' ? va.localeCompare(vb ?? '') : (vb ?? '').localeCompare(va);
      return sortConfig.dir === 'asc' ? (va || 0) - (vb || 0) : (vb || 0) - (va || 0);
    });
    return sorted;
  }, [filteredOrders, sortConfig]);

  const totalPages = Math.ceil(sortedOrders.length / ITEMS_PER_PAGE);
  const paginatedOrders = sortedOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSort = (col) => {
    setSortConfig(p => ({ col, dir: p.col === col && p.dir === 'desc' ? 'asc' : 'desc' }));
    setCurrentPage(1);
  };

  const resetPage = (setter) => (val) => { setter(val); setCurrentPage(1); };

  const SortIcon = ({ col }) => {
    if (sortConfig.col !== col) return <ChevronUp className="w-3 h-3 text-gray-300" />;
    return sortConfig.dir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-amber-500" />
      : <ChevronDown className="w-3 h-3 text-amber-500" />;
  };

  const SortableTh = ({ label, col }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:text-gray-700 select-none whitespace-nowrap"
      onClick={() => handleSort(col)}
    >
      <div className="flex items-center gap-1">{label}<SortIcon col={col} /></div>
    </th>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* ── Header ── */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {summary.total} orders — Total: {summary.revenue.toLocaleString()} K
          </p>
        </div>

        {/* ── Summary Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Orders',   value: summary.total,                          IconComp: ShoppingCart, bg: 'bg-blue-50',   text: 'text-blue-700',   iconBg: 'bg-blue-100'   },
            { label: 'Total Revenue',  value: `${summary.revenue.toLocaleString()} K`, IconComp: DollarSign,  bg: 'bg-amber-50',  text: 'text-amber-700',  iconBg: 'bg-amber-100'  },
            { label: 'Walk-in',        value: summary.walkin,                          IconComp: Users,       bg: 'bg-green-50',  text: 'text-green-700',  iconBg: 'bg-green-100'  },
            { label: 'Delivery',       value: summary.delivery,                        IconComp: Bike,        bg: 'bg-purple-50', text: 'text-purple-700', iconBg: 'bg-purple-100' },
          ].map(({ label, value, IconComp, bg, text, iconBg }) => (
            <div key={label} className={`${bg} ${text} rounded-2xl p-4 flex items-center gap-3`}>
              <div className={`${iconBg} w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0`}>
                <IconComp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs opacity-70 font-medium">{label}</p>
                <p className="text-xl font-bold">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Filter Bar ── */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="col-span-2 md:col-span-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search orders..."
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="pl-9"
              />
            </div>
            <Input
              type="date"
              value={selectedDate}
              onChange={e => resetPage(setSelectedDate)(e.target.value)}
            />
            <Select value={selectedShop} onValueChange={resetPage(setSelectedShop)}>
              <SelectTrigger><SelectValue placeholder="Shop" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Shops</SelectItem>
                {shops.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={selectedOrderType} onValueChange={resetPage(setSelectedOrderType)}>
              <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="walkin">Walk-in</SelectItem>
                <SelectItem value="delivery">Delivery</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPayment} onValueChange={resetPage(setSelectedPayment)}>
              <SelectTrigger><SelectValue placeholder="Payment" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="kpay">KPay</SelectItem>
                <SelectItem value="wavepay">Wave Pay</SelectItem>
                <SelectItem value="ayapay">AYA Pay</SelectItem>
                <SelectItem value="foodpanda">Foodpanda</SelectItem>
                <SelectItem value="grab">Grab</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* ── Orders Table ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-gray-400">Loading orders...</div>
          ) : paginatedOrders.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">No orders found for the selected date.</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your filters.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <SortableTh label="Order ID"  col="order_number" />
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Shop</th>
                      <SortableTh label="Items"     col="items_count" />
                      <SortableTh label="Total"     col="total" />
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Payment</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                      <SortableTh label="Time"      col="created_date" />
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {paginatedOrders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-gray-900 text-sm">
                          #{order.order_number || order.id?.slice(-6)}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {shopMap[order.shop_id] || '—'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {order.items?.length || 0} items
                        </td>
                        <td className="px-4 py-3 font-bold text-amber-600 text-sm">
                          {(order.total || 0).toLocaleString()} K
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${paymentColors[order.payment_method] || 'bg-gray-100 text-gray-700'}`}>
                            {paymentLabels[order.payment_method] || order.payment_method || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${getTypeBadge(order.order_source)}`}>
                            {getTypeLabel(order.order_source)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {moment(order.created_date).format('HH:mm')}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${statusColors[order.status] || 'bg-gray-100 text-gray-700'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            size="sm" variant="ghost"
                            className="h-7 text-xs gap-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, sortedOrders.length)} of {sortedOrders.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm font-medium px-2">{currentPage} / {totalPages}</span>
                    <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Order Detail Dialog ── */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.order_number || selectedOrder?.id?.slice(-6)}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Shop</p>
                  <p className="font-medium">{shopMap[selectedOrder.shop_id] || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Time</p>
                  <p className="font-medium">{moment(selectedOrder.created_date).format('HH:mm, MMM D')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Payment</p>
                  <p className="font-medium">{paymentLabels[selectedOrder.payment_method] || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Type</p>
                  <p className="font-medium">{getTypeLabel(selectedOrder.order_source)}</p>
                </div>
              </div>

              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Item</th>
                      <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500">Qty</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedOrder.items?.map((item, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 text-gray-800">{item.name}</td>
                        <td className="px-3 py-2 text-center text-gray-500">×{item.quantity}</td>
                        <td className="px-3 py-2 text-right font-medium">{(item.subtotal || 0).toLocaleString()} K</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(selectedOrder.discount > 0) && (
                <div className="flex justify-between text-sm text-gray-600 px-1">
                  <span>Discount</span>
                  <span className="text-red-500">-{selectedOrder.discount?.toLocaleString()} K</span>
                </div>
              )}

              <div className="flex justify-between items-center bg-amber-50 rounded-xl p-3">
                <span className="font-semibold text-gray-800">Total</span>
                <span className="text-xl font-bold text-amber-600">{(selectedOrder.total || 0).toLocaleString()} K</span>
              </div>

              {selectedOrder.notes && (
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Notes: </span>{selectedOrder.notes}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}