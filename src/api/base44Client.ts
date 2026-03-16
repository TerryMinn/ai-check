/**
 * Mock base44 client — localStorage-based CRUD.
 * Identical API shape to the real SDK so every page works unchanged.
 */
import {
  SHOPS, CATEGORIES, PRODUCTS, ORDERS, INVENTORY,
  APP_SETTINGS, USERS, DAILY_STOCKS, PRODUCTIONS,
  RECONCILIATIONS, DAILY_REPORTS,
} from '@/data/mockData';

const SEED_MAP: Record<string, any[]> = {
  Shop: SHOPS, Category: CATEGORIES, Product: PRODUCTS,
  Order: ORDERS, Inventory: INVENTORY, AppSettings: APP_SETTINGS,
  User: USERS, DailyStock: DAILY_STOCKS, Production: PRODUCTIONS,
  Reconciliation: RECONCILIATIONS, DailyReport: DAILY_REPORTS,
};

const generateId = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

function getAll(name: string): any[] {
  const key = `sb_${name}`;
  const raw = localStorage.getItem(key);
  if (raw !== null) return JSON.parse(raw);
  const seed = SEED_MAP[name] ?? [];
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

function saveAll(name: string, data: any[]) {
  localStorage.setItem(`sb_${name}`, JSON.stringify(data));
}

function applySort(arr: any[], sortField?: string) {
  if (!sortField) return arr;
  const desc  = sortField.startsWith('-');
  const field = desc ? sortField.slice(1) : sortField;
  return [...arr].sort((a, b) => {
    const va = a[field], vb = b[field];
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === 'string') return desc ? vb.localeCompare(va) : va.localeCompare(vb);
    return desc ? vb - va : va - vb;
  });
}

function createStore(name: string) {
  return {
    list: async (sortField?: string, limit?: number) => {
      let data = getAll(name);
      data = applySort(data, sortField);
      return limit ? data.slice(0, limit) : data;
    },
    filter: async (filters: Record<string, any> = {}, sortField?: string) => {
      let data = getAll(name).filter(item =>
        Object.entries(filters).every(([k, v]) => item[k] === v)
      );
      return applySort(data, sortField);
    },
    create: async (data: any) => {
      const all     = getAll(name);
      const newItem = { ...data, id: generateId(), created_date: new Date().toISOString() };
      all.unshift(newItem);
      saveAll(name, all);
      return newItem;
    },
    update: async (id: string, data: any) => {
      const all = getAll(name);
      const idx = all.findIndex(i => i.id === id);
      if (idx === -1) throw new Error(`[mock] ${name} not found: ${id}`);
      all[idx] = { ...all[idx], ...data };
      saveAll(name, all);
      return all[idx];
    },
    delete: async (id: string) => {
      saveAll(name, getAll(name).filter(i => i.id !== id));
    },
  };
}

export const base44 = {
  entities: {
    Shop:           createStore('Shop'),
    Category:       createStore('Category'),
    Product:        createStore('Product'),
    Order:          createStore('Order'),
    Inventory:      createStore('Inventory'),
    AppSettings:    createStore('AppSettings'),
    User:           createStore('User'),
    DailyStock:     createStore('DailyStock'),
    Production:     createStore('Production'),
    Reconciliation: createStore('Reconciliation'),
    DailyReport:    createStore('DailyReport'),
  },
  auth: {
    me:              async () => ({ id: 'user_001', full_name: 'Admin User', email: 'admin@shwebali.com', role: 'admin' }),
    logout:          () => {},
    redirectToLogin: () => {},
  },
  users: {
    inviteUser: async (email: string, role: string) => console.log('[mock] invite', email, role),
  },
};

