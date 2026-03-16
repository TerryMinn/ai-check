import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Layers, GripVertical } from 'lucide-react';

export default function Categories() {
  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    name_mm: '',
    sort_order: 0,
    is_active: true
  });

  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list('sort_order'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Category.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      handleCloseDialog();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Category.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      handleCloseDialog();
    }
  });

  const handleOpenDialog = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        name_mm: category.name_mm || '',
        sort_order: category.sort_order || 0,
        is_active: category.is_active !== false
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name: '',
        name_mm: '',
        sort_order: categories.length,
        is_active: true
      });
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingCategory(null);
  };

  const handleSubmit = () => {
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">အမျိုးအစားများ</h1>
            <p className="text-gray-500">{categories.length} အမျိုးအစား</p>
          </div>
          <Button 
            onClick={() => handleOpenDialog()}
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            အမျိုးအစားအသစ်
          </Button>
        </div>

        {/* Categories List */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          {categories.length === 0 ? (
            <div className="p-12 text-center">
              <Layers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">အမျိုးအစား မရှိသေးပါ</p>
            </div>
          ) : (
            <div className="divide-y">
              {categories.map((category, idx) => (
                <div
                  key={category.id}
                  className={`flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors ${
                    category.is_active === false ? 'opacity-60' : ''
                  }`}
                >
                  <GripVertical className="w-5 h-5 text-gray-300 cursor-grab" />
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                    <span className="font-bold text-amber-600">{idx + 1}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{category.name}</h3>
                    {category.name_mm && (
                      <p className="text-sm text-gray-500">{category.name_mm}</p>
                    )}
                  </div>
                  {category.is_active === false && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">
                      ပိတ်ထားသည်
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenDialog(category)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'အမျိုးအစားပြင်ဆင်ရန်' : 'အမျိုးအစားအသစ်ထည့်ရန်'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label>အမည် (English)</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Category name"
                />
              </div>

              <div>
                <Label>အမည် (မြန်မာ)</Label>
                <Input
                  value={formData.name_mm}
                  onChange={(e) => setFormData({ ...formData, name_mm: e.target.value })}
                  placeholder="အမျိုးအစားအမည်"
                />
              </div>

              <div>
                <Label>အစဉ်လိုက်နံပါတ်</Label>
                <Input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>အသုံးပြုနိုင်</Label>
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleCloseDialog}>
                ပယ်ဖျက်
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-amber-500 hover:bg-amber-600"
              >
                {editingCategory ? 'သိမ်းဆည်း' : 'ထည့်သွင်း'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}