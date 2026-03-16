import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Store, MapPin, Phone, Save, Percent } from 'lucide-react';

export default function Shops() {
  const [showDialog, setShowDialog] = useState(false);
  const [editingShop, setEditingShop] = useState(null);
  const [formData, setFormData] = useState({ name: '', address: '', phone: '', is_active: true });
  const [commissionForm, setCommissionForm] = useState({ grab_commission: 20, foodpanda_commission: 18 });
  const [commissionSaved, setCommissionSaved] = useState(false);
  const queryClient = useQueryClient();

  const { data: shops = [] } = useQuery({
    queryKey: ['shops'], queryFn: () => base44.entities.Shop.list('name'),
  });

  const { data: settingsList = [] } = useQuery({
    queryKey: ['app-settings'], queryFn: () => base44.entities.AppSettings.list(),
    onSuccess: (data) => {
      if (data[0]) setCommissionForm({ grab_commission: data[0].grab_commission ?? 20, foodpanda_commission: data[0].foodpanda_commission ?? 18 });
    }
  });
  const currentSettings = settingsList[0];

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Shop.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['shops'] }); handleCloseDialog(); }
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Shop.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['shops'] }); handleCloseDialog(); }
  });

  const saveSettings = async () => {
    if (currentSettings) {
      await base44.entities.AppSettings.update(currentSettings.id, commissionForm);
    } else {
      await base44.entities.AppSettings.create(commissionForm);
    }
    queryClient.invalidateQueries({ queryKey: ['app-settings'] });
    setCommissionSaved(true);
    setTimeout(() => setCommissionSaved(false), 2000);
  };

  const handleOpenDialog = (shop = null) => {
    if (shop) {
      setEditingShop(shop);
      setFormData({ name: shop.name, address: shop.address || '', phone: shop.phone || '', is_active: shop.is_active !== false });
    } else {
      setEditingShop(null);
      setFormData({ name: '', address: '', phone: '', is_active: true });
    }
    setShowDialog(true);
  };
  const handleCloseDialog = () => { setShowDialog(false); setEditingShop(null); };
  const handleSubmit = () => {
    if (editingShop) updateMutation.mutate({ id: editingShop.id, data: formData });
    else createMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500">ဆိုင်ခွဲများ နှင့် စနစ် ဆက်တင်များ</p>
          </div>
          <Button onClick={() => handleOpenDialog()} className="bg-amber-500 hover:bg-amber-600 text-white h-9">
            <Plus className="w-4 h-4 mr-1.5" />
            ဆိုင်ခွဲအသစ်
          </Button>
        </div>
      </div>

      <div className="px-6 py-5 max-w-4xl space-y-6">
        {/* Delivery Commission */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Percent className="w-4 h-4 text-amber-500" />
            <h2 className="font-semibold text-gray-800">Delivery Commission Rates</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">These rates are used to calculate net revenue for Grab and Foodpanda orders.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Grab Commission (%)</Label>
              <Input
                type="number"
                min="0" max="100"
                value={commissionForm.grab_commission}
                onChange={e => setCommissionForm(f => ({ ...f, grab_commission: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Foodpanda Commission (%)</Label>
              <Input
                type="number"
                min="0" max="100"
                value={commissionForm.foodpanda_commission}
                onChange={e => setCommissionForm(f => ({ ...f, foodpanda_commission: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={saveSettings} className={commissionSaved ? 'bg-green-500 hover:bg-green-600' : 'bg-amber-500 hover:bg-amber-600'}>
              <Save className="w-4 h-4 mr-1.5" />
              {commissionSaved ? 'Saved!' : 'Save Rates'}
            </Button>
          </div>
        </div>

        {/* Shops */}
        <div>
          <h2 className="font-semibold text-gray-800 mb-3">ဆိုင်ခွဲများ ({shops.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {shops.map(shop => (
              <div key={shop.id} className={`bg-white border border-gray-200 rounded-xl p-4 flex items-start justify-between ${shop.is_active === false ? 'opacity-60' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Store className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{shop.name}</p>
                    {shop.address && <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{shop.address}</p>}
                    {shop.phone && <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1"><Phone className="w-3 h-3" />{shop.phone}</p>}
                    {shop.is_active === false && <span className="text-xs text-gray-400 mt-1 inline-block">ပိတ်ထားသည်</span>}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => handleOpenDialog(shop)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
            {shops.length === 0 && (
              <div className="col-span-2 bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-400 text-sm">
                <Store className="w-8 h-8 mx-auto mb-2 opacity-50" />
                ဆိုင်ခွဲ မရှိသေးပါ
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingShop ? 'ဆိုင်ခွဲပြင်ဆင်ရန်' : 'ဆိုင်ခွဲအသစ်ထည့်ရန်'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label>ဆိုင်အမည်</Label><Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="ဆိုင်ခွဲ A" /></div>
            <div><Label>လိပ်စာ</Label><Textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="ဆိုင်လိပ်စာ" /></div>
            <div><Label>ဖုန်းနံပါတ်</Label><Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="09xxxxxxxxx" /></div>
            <div className="flex items-center justify-between"><Label>ဖွင့်ထားသည်</Label><Switch checked={formData.is_active} onCheckedChange={v => setFormData({ ...formData, is_active: v })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>ပယ်ဖျက်</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending} className="bg-amber-500 hover:bg-amber-600">
              {editingShop ? 'သိမ်းဆည်း' : 'ထည့်သွင်း'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}