import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from '@/components/ui/select';
import { Plus, Factory, Package, TrendingUp, TrendingDown } from 'lucide-react';
import moment from 'moment';

export default function Production() {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [selectedShop, setSelectedShop] = useState('all');
  const [formData, setFormData] = useState({
    product_id: '',
    shop_id: '',
    quantity: '',
    production_date: moment().format('YYYY-MM-DD'),
    notes: ''
  });

  const queryClient = useQueryClient();

  const { data: productions = [] } = useQuery({
    queryKey: ['productions'],
    queryFn: () => base44.entities.Production.list('-production_date', 200),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'],
    queryFn: () => base44.entities.Shop.filter({ is_active: true }),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders-production'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Production.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      handleCloseDialog();
    }
  });

  const handleOpenDialog = () => {
    setFormData({
      product_id: '',
      shop_id: shops[0]?.id || '',
      quantity: '',
      production_date: moment().format('YYYY-MM-DD'),
      notes: ''
    });
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
  };

  const handleSubmit = () => {
    createMutation.mutate({
      ...formData,
      quantity: parseFloat(formData.quantity) || 0
    });
  };

  const getProductName = (productId) => {
    return products.find(p => p.id === productId)?.name || 'Unknown';
  };

  const getShopName = (shopId) => {
    return shops.find(s => s.id === shopId)?.name || 'Unknown';
  };

  // Production vs Sales summary
  const summary = useMemo(() => {
    const todayProductions = productions.filter(p => 
      p.production_date === selectedDate &&
      (selectedShop === 'all' || p.shop_id === selectedShop)
    );

    const todayOrders = orders.filter(o => {
      const orderDate = moment(o.created_date).format('YYYY-MM-DD');
      return orderDate === selectedDate &&
        (selectedShop === 'all' || o.shop_id === selectedShop) &&
        o.status === 'completed';
    });

    // Calculate production by product
    const productionByProduct = {};
    todayProductions.forEach(p => {
      if (!productionByProduct[p.product_id]) {
        productionByProduct[p.product_id] = 0;
      }
      productionByProduct[p.product_id] += p.quantity;
    });

    // Calculate sales by product
    const salesByProduct = {};
    todayOrders.forEach(order => {
      order.items?.forEach(item => {
        if (!salesByProduct[item.product_id]) {
          salesByProduct[item.product_id] = 0;
        }
        salesByProduct[item.product_id] += item.quantity;
      });
    });

    // Combine into summary
    const allProductIds = new Set([
      ...Object.keys(productionByProduct),
      ...Object.keys(salesByProduct)
    ]);

    return Array.from(allProductIds).map(productId => ({
      product_id: productId,
      name: getProductName(productId),
      produced: productionByProduct[productId] || 0,
      sold: salesByProduct[productId] || 0,
      remaining: (productionByProduct[productId] || 0) - (salesByProduct[productId] || 0)
    })).filter(s => s.produced > 0 || s.sold > 0);
  }, [productions, orders, selectedDate, selectedShop, products]);

  const filteredProductions = productions.filter(p => 
    p.production_date === selectedDate &&
    (selectedShop === 'all' || p.shop_id === selectedShop)
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">ထုတ်လုပ်မှု</h1>
            <p className="text-gray-500">ထုတ်လုပ်မှုနှင့် ရောင်းချမှု ခြုံငုံသုံးသပ်ချက်</p>
          </div>

          <div className="flex items-center gap-3">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40"
            />
            <Select value={selectedShop} onValueChange={setSelectedShop}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">အားလုံး</SelectItem>
                {shops.map(shop => (
                  <SelectItem key={shop.id} value={shop.id}>{shop.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={handleOpenDialog}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              ထုတ်လုပ်မှုမှတ်တမ်း
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            ထုတ်လုပ်မှု vs ရောင်းချမှု - {moment(selectedDate).format('MMMM D, YYYY')}
          </h2>
          
          {summary.length === 0 ? (
            <p className="text-gray-500 text-center py-8">ဒေတာမရှိပါ</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {summary.map(item => (
                <div 
                  key={item.product_id}
                  className="bg-gray-50 rounded-xl p-4"
                >
                  <h3 className="font-semibold text-gray-800 mb-3">{item.name}</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 flex items-center gap-2">
                        <Factory className="w-4 h-4" />
                        ထုတ်လုပ်
                      </span>
                      <span className="font-bold text-blue-600">{item.produced}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 flex items-center gap-2">
                        <TrendingDown className="w-4 h-4" />
                        ရောင်း
                      </span>
                      <span className="font-bold text-orange-600">{item.sold}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-gray-500 flex items-center gap-2">
                        <Package className="w-4 h-4" />
                        ကျန်
                      </span>
                      <span className={`font-bold ${item.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {item.remaining}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Production List */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="font-bold text-gray-900">ထုတ်လုပ်မှုမှတ်တမ်းများ</h2>
          </div>
          
          {filteredProductions.length === 0 ? (
            <div className="p-12 text-center">
              <Factory className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">ထုတ်လုပ်မှုမှတ်တမ်း မရှိပါ</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredProductions.map(production => (
                <div key={production.id} className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                    <Factory className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {getProductName(production.product_id)}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {getShopName(production.shop_id)} • {moment(production.production_date).format('MMM D')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-blue-600">{production.quantity}</span>
                    <p className="text-xs text-gray-400">ခု</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>ထုတ်လုပ်မှုမှတ်တမ်းထည့်ရန်</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label>ပစ္စည်း</Label>
                <Select
                  value={formData.product_id}
                  onValueChange={(value) => setFormData({ ...formData, product_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="ပစ္စည်းရွေးပါ" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>ဆိုင်ခွဲ</Label>
                <Select
                  value={formData.shop_id}
                  onValueChange={(value) => setFormData({ ...formData, shop_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="ဆိုင်ခွဲရွေးပါ" />
                  </SelectTrigger>
                  <SelectContent>
                    {shops.map(shop => (
                      <SelectItem key={shop.id} value={shop.id}>
                        {shop.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>အရေအတွက်</Label>
                <Input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="0"
                />
              </div>

              <div>
                <Label>ရက်စွဲ</Label>
                <Input
                  type="date"
                  value={formData.production_date}
                  onChange={(e) => setFormData({ ...formData, production_date: e.target.value })}
                />
              </div>

              <div>
                <Label>မှတ်ချက်</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="မှတ်ချက် (optional)"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleCloseDialog}>
                ပယ်ဖျက်
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={createMutation.isPending || !formData.product_id || !formData.quantity}
                className="bg-amber-500 hover:bg-amber-600"
              >
                သိမ်းဆည်း
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}