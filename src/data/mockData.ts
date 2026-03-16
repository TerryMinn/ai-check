// ─── Seed data for local-only (no backend) mode ───────────────

export const SHOPS = [
  { id: 'shop_001', name: 'ရွှေဗလီ (မင်္ဂလာဒုံ)', address: 'မင်္ဂလာဒုံမြို့နယ်', phone: '09-123-456-789', is_active: true },
  { id: 'shop_002', name: 'ရွှေဗလီ (စမ်းချောင်း)', address: 'စမ်းချောင်းမြို့နယ်', phone: '09-987-654-321', is_active: true },
  { id: 'shop_003', name: 'ရွှေဗလီ (မရမ်းကုန်း)', address: 'မရမ်းကုန်းမြို့နယ်', phone: '09-111-222-333', is_active: true },
];

export const CATEGORIES = [
  { id: 'cat_001', name: 'Yogurt',   name_mm: 'ဒိန်ချဉ်',       sort_order: 1, is_active: true },
  { id: 'cat_002', name: 'Smoothie', name_mm: 'ဖျော်ရည်ကြမ်း', sort_order: 2, is_active: true },
  { id: 'cat_003', name: 'Drink',    name_mm: 'ဖျော်ရည်',       sort_order: 3, is_active: true },
  { id: 'cat_004', name: 'Snack',    name_mm: 'သရေစာ',          sort_order: 4, is_active: true },
];

export const PRODUCTS = [
  { id: 'prod_001', name: 'Original Yogurt',    category_id: 'cat_001', price: 2500, is_active: true, track_inventory: true  },
  { id: 'prod_002', name: 'Mango Yogurt',       category_id: 'cat_001', price: 3000, is_active: true, track_inventory: true  },
  { id: 'prod_003', name: 'Strawberry Yogurt',  category_id: 'cat_001', price: 3000, is_active: true, track_inventory: true  },
  { id: 'prod_004', name: 'Blueberry Yogurt',   category_id: 'cat_001', price: 3000, is_active: true, track_inventory: true  },
  { id: 'prod_005', name: 'Mixed Fruit Yogurt', category_id: 'cat_001', price: 3500, is_active: true, track_inventory: true  },
  { id: 'prod_006', name: 'Honey Yogurt',       category_id: 'cat_001', price: 3000, is_active: true, track_inventory: true  },
  { id: 'prod_007', name: 'Granola Bowl',       category_id: 'cat_001', price: 4000, is_active: true, track_inventory: true  },
  { id: 'prod_008', name: 'Mango Smoothie',     category_id: 'cat_002', price: 3500, is_active: true, track_inventory: true  },
  { id: 'prod_009', name: 'Berry Smoothie',     category_id: 'cat_002', price: 3500, is_active: true, track_inventory: true  },
  { id: 'prod_010', name: 'Lemon Tea',          category_id: 'cat_003', price: 2000, is_active: true, track_inventory: false },
  { id: 'prod_011', name: 'Milk Tea',           category_id: 'cat_003', price: 2500, is_active: true, track_inventory: false },
  { id: 'prod_012', name: 'Waffle',             category_id: 'cat_004', price: 3000, is_active: true, track_inventory: true  },
];

export const APP_SETTINGS = [
  { id: 'settings_001', grab_commission: 20, foodpanda_commission: 18 },
];

export const USERS = [
  { id: 'user_001', full_name: 'Admin User',    email: 'admin@shwebali.com',   role: 'admin',   is_active: true },
  { id: 'user_002', full_name: 'Manager Ko Ko', email: 'manager@shwebali.com', role: 'manager', is_active: true },
  { id: 'user_003', full_name: 'Staff Ma Ma',   email: 'staff1@shwebali.com',  role: 'staff',   is_active: true },
  { id: 'user_004', full_name: 'Staff Aung',    email: 'staff2@shwebali.com',  role: 'staff',   is_active: true },
];

export const INVENTORY = SHOPS.flatMap((shop, si) =>
  PRODUCTS.filter(p => p.track_inventory).map((product, pi) => ({
    id:                  `inv_${shop.id}_${product.id}`,
    shop_id:             shop.id,
    product_id:          product.id,
    quantity:            [45, 30, 20, 15, 10, 5, 25, 38, 22][pi % 9] + si * 3,
    low_stock_threshold: 10,
  }))
);

// ─── seeded pseudo-random ────────────────────────────────────
function seededRand(seed: number) {
  let s = seed;
  return () => {
    s = ((s * 1664525 + 1013904223) | 0) >>> 0;
    return s / 0xffffffff;
  };
}

// ─── Orders (last 14 days) ───────────────────────────────────
export const ORDERS = (() => {
  const rand    = seededRand(42);
  const orders: any[] = [];
  const shopIds = SHOPS.map(s => s.id);
  let counter   = 1;

  for (let d = 13; d >= 0; d--) {
    const base = new Date();
    base.setDate(base.getDate() - d);
    const dateStr = base.toISOString().slice(0, 10);

    shopIds.forEach(shopId => {
      const count = Math.floor(rand() * 9) + 6;
      for (let i = 0; i < count; i++) {
        const srcR   = rand();
        const source = srcR < 0.75 ? 'walkin' : srcR < 0.87 ? 'foodpanda' : 'grab';
        let payment: string;
        if (source === 'foodpanda') payment = 'foodpanda';
        else if (source === 'grab') payment = 'grab';
        else {
          const pr = rand();
          payment = pr < 0.40 ? 'cash' : pr < 0.65 ? 'kpay' : pr < 0.80 ? 'wavepay' : 'ayapay';
        }

        const numItems = Math.floor(rand() * 3) + 1;
        const items: any[]  = [];
        const used   = new Set<string>();
        for (let j = 0; j < numItems; j++) {
          let prod: any;
          let tries = 0;
          do { prod = PRODUCTS[Math.floor(rand() * PRODUCTS.length)]; tries++; }
          while (used.has(prod.id) && tries < 10);
          used.add(prod.id);
          const qty = Math.floor(rand() * 3) + 1;
          items.push({ product_id: prod.id, name: prod.name, price: prod.price, quantity: qty, subtotal: prod.price * qty });
        }

        const total    = items.reduce((s, it) => s + it.subtotal, 0);
        const commRate = source === 'foodpanda' ? 18 : source === 'grab' ? 20 : 0;
        const commAmt  = Math.round(total * commRate / 100);
        const hour     = Math.floor(rand() * 12) + 8;
        const minute   = Math.floor(rand() * 60);
        const created  = `${dateStr}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}:00.000Z`;

        orders.push({
          id: `order_${String(counter).padStart(5,'0')}`,
          order_number: `${dateStr.replace(/-/g,'').slice(2)}-${String(counter).padStart(4,'0')}`,
          shop_id: shopId, items, subtotal: total, discount: 0, total,
          payment_method: payment, order_source: source,
          commission_rate: commRate, commission_amount: commAmt,
          net_revenue: total - commAmt, platform_order_id: null,
          status: 'completed', created_date: created,
        });
        counter++;
      }
    });
  }
  return orders.sort((a, b) => b.created_date.localeCompare(a.created_date));
})();

// ─── Daily stocks (last 7 days) ──────────────────────────────
export const DAILY_STOCKS = (() => {
  const rand  = seededRand(99);
  const items: any[] = [];
  let   idx   = 1;
  for (let d = 6; d >= 0; d--) {
    const base = new Date();
    base.setDate(base.getDate() - d);
    const dateStr = base.toISOString().slice(0, 10);
    SHOPS.forEach(shop => {
      PRODUCTS.filter(p => p.track_inventory).forEach(prod => {
        items.push({ id: `ds_${String(idx).padStart(5,'0')}`, product_id: prod.id, shop_id: shop.id, stock_date: dateStr, stock_input: Math.floor(rand() * 30) + 10 });
        idx++;
      });
    });
  }
  return items;
})();

// ─── Productions (last 7 days) ───────────────────────────────
export const PRODUCTIONS = (() => {
  const rand  = seededRand(77);
  const items: any[] = [];
  let   idx   = 1;
  for (let d = 6; d >= 0; d--) {
    const base = new Date();
    base.setDate(base.getDate() - d);
    const dateStr = base.toISOString().slice(0, 10);
    PRODUCTS.filter(p => p.track_inventory && p.category_id !== 'cat_004').forEach(prod => {
      items.push({ id: `prod_rec_${String(idx).padStart(4,'0')}`, product_id: prod.id, shop_id: 'shop_001', quantity: Math.floor(rand() * 50) + 20, production_date: dateStr, notes: '' });
      idx++;
    });
  }
  return items;
})();

export const RECONCILIATIONS: any[] = [];
export const DAILY_REPORTS: any[]   = [];

