import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_STOCK_HISTORY,
  INITIAL_STOCK_ITEMS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from '../data/seed';
import {
  AppScreen,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductStatus,
  StockHistoryEntry,
  StockItem,
  Transaction,
  TransactionItem,
  UserAccount,
  UserRole,
} from '../types';

interface PersistedState {
  currentUser: UserAccount | null;
  products: Product[];
  stockItems: StockItem[];
  stockHistory: StockHistoryEntry[];
  transactions: Transaction[];
  users: UserAccount[];
  cart: Record<number, number>;
  lastTransaction: Transaction | null;
  baseDailySales: number;
  baseDailyTrxCount: number;
  baseDailyItemsSold: number;
}

const STORAGE_KEY = 'indah_juice_pos_state_v1';

const DEFAULT_CART: Record<number, number> = {
  16: 2,
  1: 1,
  13: 1,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        currentUser: parsed.currentUser ?? null,
        products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
        stockItems: parsed.stockItems?.length ? parsed.stockItems : INITIAL_STOCK_ITEMS,
        stockHistory: parsed.stockHistory?.length ? parsed.stockHistory : INITIAL_STOCK_HISTORY,
        transactions: parsed.transactions?.length ? parsed.transactions : INITIAL_TRANSACTIONS,
        users: parsed.users?.length ? parsed.users : INITIAL_USERS,
        cart: parsed.cart ?? DEFAULT_CART,
        lastTransaction: parsed.lastTransaction ?? null,
        baseDailySales: parsed.baseDailySales ?? 325000,
        baseDailyTrxCount: parsed.baseDailyTrxCount ?? 24,
        baseDailyItemsSold: parsed.baseDailyItemsSold ?? 38,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    currentUser: null,
    products: INITIAL_PRODUCTS,
    stockItems: INITIAL_STOCK_ITEMS,
    stockHistory: INITIAL_STOCK_HISTORY,
    transactions: INITIAL_TRANSACTIONS,
    users: INITIAL_USERS,
    cart: DEFAULT_CART,
    lastTransaction: null,
    baseDailySales: 325000,
    baseDailyTrxCount: 24,
    baseDailyItemsSold: 38,
  };
}

interface AppContextValue {
  screen: AppScreen;
  editingProductId: number | null;
  navigate: (next: AppScreen, options?: { productId?: number | null }) => void;
  currentUser: UserAccount | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  isOffline: boolean;
  toggleOffline: () => void;
  products: Product[];
  saveProduct: (data: {
    id?: number;
    name: string;
    cat: ProductCategory;
    price: number;
    status: ProductStatus;
    visualKey?: string;
  }) => void;
  deleteProduct: (id: number) => void;
  cart: Record<number, number>;
  updateCartQty: (productId: number, delta: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  cartItemsList: TransactionItem[];
  nextTransactionId: string;
  completePayment: (method: PaymentMethod, cashReceived?: number) => Transaction;
  lastTransaction: Transaction | null;
  transactions: Transaction[];
  stockItems: StockItem[];
  stockHistory: StockHistoryEntry[];
  adjustStock: (id: number, delta: number) => void;
  users: UserAccount[];
  addOrUpdateUser: (data: { id?: number; name: string; username?: string; role: UserRole }) => void;
  toggleUserActive: (id: number) => void;
  updatePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  todaySalesTotal: number;
  todayTrxCount: number;
  todayItemsSold: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [screen, setScreen] = useState<AppScreen>(() => (state.currentUser ? (state.currentUser.role === 'Karyawan' ? 'pos' : 'dashboard') : 'login'));
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const navigate = (next: AppScreen, options?: { productId?: number | null }) => {
    if (options && 'productId' in options) {
      setEditingProductId(options.productId ?? null);
    } else if (next !== 'product-form') {
      setEditingProductId(null);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const login = (username: string, password: string): { ok: boolean; error?: string } => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();
    if (!cleanUser || !cleanPass) {
      return { ok: false, error: 'Username dan password wajib diisi.' };
    }

    // Match seeded user or demo credentials from Stitch 01._Login.html
    const matched = state.users.find((u) => u.username.toLowerCase() === cleanUser);
    if (matched) {
      if (!matched.active) {
        return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Owner.' };
      }
      const expectedPass = matched.password || (matched.role === 'Owner' ? 'indah2026' : 'kasir2026');
      if (cleanPass !== expectedPass) {
        return { ok: false, error: 'Username atau password tidak sesuai. Periksa kembali akun Anda.' };
      }
      setState((prev) => ({ ...prev, currentUser: matched }));
      navigate(matched.role === 'Karyawan' ? 'pos' : 'dashboard');
      return { ok: true };
    }

    // Support kasir.indah1 demo account from 01._Login.html
    if (cleanUser === 'kasir.indah1' && cleanPass === 'kasir2026') {
      const kasirUser: UserAccount = state.users.find((u) => u.role === 'Karyawan') || {
        id: 2,
        name: 'Siti Aminah',
        username: 'kasir.indah1',
        role: 'Karyawan',
        active: true,
      };
      setState((prev) => ({ ...prev, currentUser: kasirUser }));
      navigate('pos');
      return { ok: true };
    }

    return { ok: false, error: 'Username atau password tidak sesuai. Periksa kembali akun Anda.' };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    navigate('login');
  };

  const toggleOffline = () => setIsOffline((prev) => !prev);

  const saveProduct = (data: {
    id?: number;
    name: string;
    cat: ProductCategory;
    price: number;
    status: ProductStatus;
    visualKey?: string;
  }) => {
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          products: prev.products.map((p) =>
            p.id === data.id
              ? { ...p, name: data.name, cat: data.cat, price: data.price, status: data.status, visualKey: data.visualKey }
              : p
          ),
        };
      }
      const maxId = prev.products.reduce((acc, p) => Math.max(acc, p.id), 0);
      const newProduct: Product = {
        id: maxId + 1,
        name: data.name,
        cat: data.cat,
        price: data.price,
        status: data.status,
        visualKey: data.visualKey,
      };
      return {
        ...prev,
        products: [newProduct, ...prev.products],
      };
    });
  };

  const deleteProduct = (id: number) => {
    setState((prev) => {
      const nextCart = { ...prev.cart };
      delete nextCart[id];
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        cart: nextCart,
      };
    });
  };

  const updateCartQty = (productId: number, delta: number) => {
    setState((prev) => {
      const current = prev.cart[productId] || 0;
      const next = current + delta;
      const nextCart = { ...prev.cart };
      if (next <= 0) {
        delete nextCart[productId];
      } else {
        nextCart[productId] = next;
      }
      return { ...prev, cart: nextCart };
    });
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: {} }));
  };

  const cartItemsList: TransactionItem[] = Object.entries(state.cart)
    .map(([idStr, qty]) => {
      const prod = state.products.find((p) => p.id === Number(idStr));
      if (!prod || qty <= 0) return null;
      return {
        productId: prod.id,
        name: prod.name,
        price: prod.price,
        qty,
      };
    })
    .filter((item): item is TransactionItem => item !== null);

  const cartTotal = cartItemsList.reduce((acc, item) => acc + item.price * item.qty, 0);
  const cartCount = cartItemsList.reduce((acc, item) => acc + item.qty, 0);

  const extraTrxCount = Math.max(0, state.transactions.length - INITIAL_TRANSACTIONS.length);
  const nextSeq = 25 + extraTrxCount;
  const nextTransactionId = `TRX-20261213-${String(nextSeq).padStart(3, '0')}`;

  const completePayment = (method: PaymentMethod, cashReceived?: number): Transaction => {
    const items = cartItemsList.length
      ? cartItemsList
      : [
          { productId: 16, name: 'Jus Alpukat', price: 15000, qty: 2 },
          { productId: 1, name: 'Cilok', price: 10000, qty: 1 },
          { productId: 13, name: 'Milo', price: 8000, qty: 1 },
        ];
    const total = items.reduce((acc, it) => acc + it.price * it.qty, 0);
    const paidAmount = method === 'QRIS' ? total : (cashReceived ?? total);
    const change = method === 'QRIS' ? 0 : Math.max(0, paidAmount - total);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const cashierShort = state.currentUser?.name.split(' ')[0] || 'Siti';

    const newTrx: Transaction = {
      id: nextTransactionId,
      time: `${hh}.${mm} WIB`,
      dateLabel: '13 Des 2026',
      cashier: cashierShort === 'Ibu' ? 'Owner' : cashierShort,
      paymentMethod: method,
      total,
      cashReceived: paidAmount,
      change,
      items,
      summaryItems: items.map((it) => `${it.qty}x ${it.name} (Rp${(it.price * it.qty).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')})`),
    };

    setState((prev) => {
      // Deduct linked stock items gently
      const updatedStock = prev.stockItems.map((s) => {
        if (!s.linkedProductIds) return s;
        const soldQty = items
          .filter((it) => s.linkedProductIds?.includes(it.productId))
          .reduce((acc, it) => acc + it.qty, 0);
        if (soldQty <= 0) return s;
        return { ...s, qty: Math.max(0, s.qty - soldQty) };
      });

      const updatedProducts = prev.products.map((p) => {
        const linkedStock = updatedStock.find((s) => s.linkedProductIds?.includes(p.id));
        if (!linkedStock) return p;
        const nextStatus: ProductStatus = linkedStock.qty === 0 ? 'Habis' : linkedStock.qty <= linkedStock.min ? 'Menipis' : 'Tersedia';
        return { ...p, status: nextStatus };
      });

      return {
        ...prev,
        transactions: [newTrx, ...prev.transactions],
        lastTransaction: newTrx,
        cart: {},
        stockItems: updatedStock,
        products: updatedProducts,
      };
    });

    navigate('success');
    return newTrx;
  };

  const adjustStock = (id: number, delta: number) => {
    setState((prev) => {
      const target = prev.stockItems.find((s) => s.id === id);
      if (!target) return prev;
      const nextQty = Math.max(0, target.qty + delta);
      const updatedStock = prev.stockItems.map((s) => (s.id === id ? { ...s, qty: nextQty } : s));

      const updatedProducts = prev.products.map((p) => {
        if (!target.linkedProductIds?.includes(p.id)) return p;
        const nextStatus: ProductStatus = nextQty === 0 ? 'Habis' : nextQty <= target.min ? 'Menipis' : 'Tersedia';
        return { ...p, status: nextStatus };
      });

      const actor = prev.currentUser?.name.split(' ')[0] || 'Owner';
      const entry: StockHistoryEntry = {
        id: `sh-${Date.now()}`,
        title: `${target.name} (${delta > 0 ? `+${delta}` : delta} ${target.unit})`,
        meta: `Baru saja • ${actor} • Penyesuaian Manual`,
        badgeType: nextQty === 0 ? 'Habis' : delta > 0 ? 'Tambah' : 'Kurangi',
      };

      return {
        ...prev,
        stockItems: updatedStock,
        products: updatedProducts,
        stockHistory: [entry, ...prev.stockHistory],
      };
    });
  };

  const addOrUpdateUser = (data: { id?: number; name: string; username?: string; role: UserRole }) => {
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === data.id
              ? {
                  ...u,
                  name: data.name,
                  username: data.username || u.username,
                  role: data.role,
                }
              : u
          ),
        };
      }
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'staff';
      const username = data.username?.trim() || `${data.role === 'Owner' ? 'owner' : 'kasir'}.${slug}`;
      const newUser: UserAccount = {
        id: Date.now(),
        name: data.name,
        username,
        password: data.role === 'Owner' ? 'indah2026' : 'kasir2026',
        role: data.role,
        active: true,
      };
      return {
        ...prev,
        users: [...prev.users, newUser],
      };
    });
  };

  const toggleUserActive = (id: number) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id && u.role !== 'Owner' ? { ...u, active: !u.active } : u)),
    }));
  };

  const updatePassword = (currentPassword: string, newPassword: string): { ok: boolean; error?: string } => {
    if (newPassword.trim().length < 6) {
      return { ok: false, error: 'Password baru minimal 6 karakter.' };
    }
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updatedUser = { ...prev.currentUser, password: newPassword.trim() };
      return {
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map((u) => (u.id === updatedUser.id ? { ...u, password: newPassword.trim() } : u)),
      };
    });
    return { ok: true };
  };

  const addedTransactions = state.transactions.slice(0, extraTrxCount);
  const addedSales = addedTransactions.reduce((acc, t) => acc + t.total, 0);
  const addedItems = addedTransactions.reduce((acc, t) => acc + t.items.reduce((s, it) => s + it.qty, 0), 0);

  const todaySalesTotal = state.baseDailySales + addedSales;
  const todayTrxCount = state.baseDailyTrxCount + extraTrxCount;
  const todayItemsSold = state.baseDailyItemsSold + addedItems;

  return (
    <AppContext.Provider
      value={{
        screen,
        editingProductId,
        navigate,
        currentUser: state.currentUser,
        login,
        logout,
        isOffline,
        toggleOffline,
        products: state.products,
        saveProduct,
        deleteProduct,
        cart: state.cart,
        updateCartQty,
        clearCart,
        cartTotal,
        cartCount,
        cartItemsList,
        nextTransactionId,
        completePayment,
        lastTransaction: state.lastTransaction,
        transactions: state.transactions,
        stockItems: state.stockItems,
        stockHistory: state.stockHistory,
        adjustStock,
        users: state.users,
        addOrUpdateUser,
        toggleUserActive,
        updatePassword,
        todaySalesTotal,
        todayTrxCount,
        todayItemsSold,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
