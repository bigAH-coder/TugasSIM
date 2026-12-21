export type ProductCategory = 'Makanan' | 'Minuman' | 'Jus Buah';

export type ProductStatus = 'Tersedia' | 'Menipis' | 'Habis';

export interface Product {
  id: number;
  name: string;
  cat: ProductCategory;
  price: number;
  status: ProductStatus;
  imageUrl?: string;
  visualKey?: string;
}

export interface StockItem {
  id: number;
  name: string;
  qty: number;
  min: number;
  unit: string;
  linkedProductIds?: number[];
}

export interface StockHistoryEntry {
  id: string;
  title: string;
  meta: string;
  badgeType: 'Habis' | 'Tambah' | 'Kurangi';
}

export interface TransactionItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

export type PaymentMethod = 'Tunai' | 'QRIS';

export interface Transaction {
  id: string;
  time: string;
  dateLabel: string;
  cashier: string;
  paymentMethod?: PaymentMethod;
  total: number;
  cashReceived: number;
  change: number;
  items: TransactionItem[];
  summaryItems: string[];
}

export type UserRole = 'Owner' | 'Karyawan';

export interface UserAccount {
  id: number;
  name: string;
  username: string;
  password?: string;
  role: UserRole;
  active: boolean;
}

export type AppScreen =
  | 'login'
  | 'dashboard'
  | 'pos'
  | 'payment'
  | 'success'
  | 'products'
  | 'product-form'
  | 'transactions'
  | 'stock'
  | 'reports'
  | 'top-products'
  | 'users'
  | 'settings';
