import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { RefreshCw, LayoutGrid } from 'lucide-react';
import CategorySidebar from '@/components/pos/CategorySidebar';
import ProductGrid from '@/components/pos/ProductGrid';
import OrderPanel from '@/components/pos/OrderPanel';
import PaymentModal from '@/components/pos/PaymentModal';
import Receipt from '@/components/pos/Receipt';

export default function POS() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cartItems, setCartItems] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [selectedShop, setSelectedShop] = useState(null);

  const queryClient = useQueryClient();

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.filter({ is_active: true }, 'sort_order'),
  });

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.filter({ is_active: true }),
  });

  const { data: settingsList = [] } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => base44.entities.AppSettings.list(),
  });
  const settings = settingsList[0] || { grab_commission: 20, foodpanda_commission: 18 };

  useEffect(() => {
    if (shops.length > 0 && !selectedShop) setSelectedShop(shops[0]);
  }, [shops]);

  const createOrderMutation = useMutation({
    mutationFn: (orderData) => base44.entities.Order.create(orderData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  });

  const addToCart = useCallback((product) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) {
        return prev.map(i =>
          i.product_id === product.id
            ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.price }
            : i
        );
      }
      return [...prev, { product_id: product.id, name: product.name, price: product.price, quantity: 1, subtotal: product.price }];
    });
  }, []);

  const updateQuantity = useCallback((productId, qty) => {
    if (qty <= 0) {
      setCartItems(prev => prev.filter(i => i.product_id !== productId));
    } else {
      setCartItems(prev => prev.map(i =>
        i.product_id === productId ? { ...i, quantity: qty, subtotal: qty * i.price } : i
      ));
    }
  }, []);

  const removeItem = useCallback((productId) => {
    setCartItems(prev => prev.filter(i => i.product_id !== productId));
  }, []);

  const total = cartItems.reduce((s, i) => s + i.subtotal, 0);

  const handleConfirmOrder = async ({ paymentMethod, orderSource, commissionRate, platformOrderId }) => {
    const commissionAmount = commissionRate > 0 ? Math.round(total * commissionRate / 100) : 0;
    const netRevenue = total - commissionAmount;
    const orderNumber = `${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`;

    const orderData = {
      order_number: orderNumber,
      shop_id: selectedShop?.id,
      items: cartItems,
      subtotal: total,
      discount: 0,
      total,
      payment_method: paymentMethod,
      order_source: orderSource,
      commission_rate: commissionRate,
      commission_amount: commissionAmount,
      net_revenue: netRevenue,
      platform_order_id: platformOrderId || null,
      status: 'completed',
    };

    const order = await createOrderMutation.mutateAsync(orderData);
    setLastOrder({ ...order, ...orderData });
    setCartItems([]);
    setShowPaymentModal(false);
    setShowReceipt(true);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center justify-between flex-shrink-0 h-12">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg overflow-hidden border border-gray-100 bg-white flex items-center justify-center">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a81b03c2d0fe7d70ca44c3/cada59c88_bg-white.png"
              alt="Logo"
              className="h-6 w-6 object-contain"
            />
          </div>
          <span className="font-semibold text-sm text-gray-800">ရွှေဗလီ — POS</span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedShop?.id || ''}
            onChange={e => setSelectedShop(shops.find(s => s.id === e.target.value))}
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
          >
            {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <button
            onClick={() => queryClient.invalidateQueries()}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            to={createPageUrl('Dashboard')}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <LayoutGrid className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Category Sidebar */}
        <CategorySidebar
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Center: Product Grid */}
        <ProductGrid
          products={products}
          selectedCategory={selectedCategory}
          onAddToCart={addToCart}
        />

        {/* Right: Order Panel */}
        <OrderPanel
          items={cartItems}
          total={total}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onClearCart={() => setCartItems([])}
          onCheckout={() => setShowPaymentModal(true)}
        />
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          total={total}
          settings={settings}
          onConfirm={handleConfirmOrder}
          onCancel={() => setShowPaymentModal(false)}
          isProcessing={createOrderMutation.isPending}
        />
      )}

      {/* Receipt */}
      {showReceipt && lastOrder && (
        <Receipt
          order={lastOrder}
          shop={selectedShop}
          onPrint={() => window.print()}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
}