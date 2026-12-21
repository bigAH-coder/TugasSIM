import { Product, StockHistoryEntry, StockItem, Transaction, UserAccount } from '../types';

export const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCWKOD-GB5EWKLQcqBCzOGqzKWE_03U4gqMmtdp5dlY66i4R4OANn5C3xWzyMJuFidU5CzlJsV1YD51yn_Rb6_ujRL9iAVIthVsMlrW5uj8tx6GmedBYmFIglb3gqpmOEpsvVPjlgNP_6CNh7ZshxaX4NX_sNnwCF7rV2ZpXby4xmoOvyN3OG0vmHY1WkEufx6RFmTXfS-fLGhqmxpkDEjIE2xRjkUtWY6dnwnvVyfgbjyvUnRXyIx5AWg';

export const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: 'Cilok', cat: 'Makanan', price: 10000, status: 'Menipis' },
  { id: 2, name: 'Jasuke', cat: 'Makanan', price: 10000, status: 'Tersedia' },
  { id: 3, name: 'Es Teh', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 4, name: 'Nutrisari Jeruk', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 5, name: 'Nutrisari Jambu', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 6, name: 'Nutrisari Mangga', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 7, name: 'Nutrisari Strawberry', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 8, name: 'Nutrisari Jeruk Nipis', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 9, name: 'Nutrisari Cocopandan', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 10, name: 'Nutrisari Markisa', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 11, name: 'Nutrisari Blewah', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 12, name: 'Nutrisari Milky Orange', cat: 'Minuman', price: 5000, status: 'Tersedia' },
  { id: 13, name: 'Milo', cat: 'Minuman', price: 8000, status: 'Tersedia' },
  { id: 14, name: 'Good Day Freeze', cat: 'Minuman', price: 8000, status: 'Tersedia' },
  { id: 15, name: 'Good Day Cappuccino', cat: 'Minuman', price: 8000, status: 'Tersedia' },
  { id: 16, name: 'Jus Alpukat', cat: 'Jus Buah', price: 15000, status: 'Menipis' },
  { id: 17, name: 'Jus Mangga', cat: 'Jus Buah', price: 15000, status: 'Tersedia' },
  { id: 18, name: 'Jus Jambu', cat: 'Jus Buah', price: 15000, status: 'Tersedia' },
  { id: 19, name: 'Jus Jeruk', cat: 'Jus Buah', price: 15000, status: 'Tersedia' },
  { id: 20, name: 'Jus Melon', cat: 'Jus Buah', price: 15000, status: 'Tersedia' },
  { id: 21, name: 'Jus Stroberi', cat: 'Jus Buah', price: 15000, status: 'Tersedia' },
  { id: 22, name: 'Jus Buah Naga', cat: 'Jus Buah', price: 15000, status: 'Tersedia' },
  { id: 23, name: 'Jus Sirsak', cat: 'Jus Buah', price: 15000, status: 'Habis' },
];

export const INITIAL_STOCK_ITEMS: StockItem[] = [
  { id: 1, name: 'Buah Sirsak (Jus Sirsak)', qty: 0, min: 5, unit: 'porsi', linkedProductIds: [23] },
  { id: 2, name: 'Buah Alpukat (Jus Alpukat)', qty: 4, min: 8, unit: 'porsi', linkedProductIds: [16] },
  { id: 3, name: 'Adonan Cilok (Cilok)', qty: 6, min: 10, unit: 'porsi', linkedProductIds: [1] },
  { id: 4, name: 'Jagung & Susu (Jasuke)', qty: 18, min: 8, unit: 'porsi', linkedProductIds: [2] },
  { id: 5, name: 'Sachet Nutrisari (10 Varian)', qty: 45, min: 15, unit: 'sachet', linkedProductIds: [4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { id: 6, name: 'Milo & Good Day', qty: 24, min: 10, unit: 'sachet', linkedProductIds: [13, 14, 15] },
];

export const INITIAL_STOCK_HISTORY: StockHistoryEntry[] = [
  {
    id: 'sh-1',
    title: 'Buah Sirsak (-4 porsi)',
    meta: '20.40 WIB • Kasir Budi • Terjual / Habis',
    badgeType: 'Habis',
  },
  {
    id: 'sh-2',
    title: 'Sachet Nutrisari Jeruk (+20 sachet)',
    meta: '15.10 WIB • Owner • Belanja Harian',
    badgeType: 'Tambah',
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'TRX-20261213-024',
    time: '21.15 WIB',
    dateLabel: '13 Des 2026',
    cashier: 'Siti',
    paymentMethod: 'Tunai',
    total: 40000,
    cashReceived: 50000,
    change: 10000,
    items: [
      { productId: 16, name: 'Jus Alpukat', price: 15000, qty: 2 },
      { productId: 1, name: 'Cilok', price: 10000, qty: 1 },
    ],
    summaryItems: ['2x Jus Alpukat (Rp30.000)', '1x Cilok (Rp10.000)'],
  },
  {
    id: 'TRX-20261213-023',
    time: '20.12 WIB',
    dateLabel: '13 Des 2026',
    cashier: 'Budi',
    paymentMethod: 'Tunai',
    total: 23000,
    cashReceived: 25000,
    change: 2000,
    items: [
      { productId: 2, name: 'Jasuke', price: 10000, qty: 1 },
      { productId: 13, name: 'Milo', price: 8000, qty: 1 },
      { productId: 3, name: 'Es Teh', price: 5000, qty: 1 },
    ],
    summaryItems: ['1x Jasuke (Rp10.000)', '1x Milo (Rp8.000)', '1x Es Teh (Rp5.000)'],
  },
  {
    id: 'TRX-20261213-022',
    time: '19.45 WIB',
    dateLabel: '13 Des 2026',
    cashier: 'Rina',
    paymentMethod: 'QRIS',
    total: 20000,
    cashReceived: 20000,
    change: 0,
    items: [
      { productId: 17, name: 'Jus Mangga', price: 15000, qty: 1 },
      { productId: 4, name: 'Nutrisari Jeruk', price: 5000, qty: 1 },
    ],
    summaryItems: ['1x Jus Mangga (Rp15.000)', '1x Nutrisari Jeruk (Rp5.000)'],
  },
  {
    id: 'TRX-20261213-021',
    time: '18.50 WIB',
    dateLabel: '13 Des 2026',
    cashier: 'Budi',
    paymentMethod: 'Tunai',
    total: 18000,
    cashReceived: 20000,
    change: 2000,
    items: [
      { productId: 1, name: 'Cilok', price: 10000, qty: 1 },
      { productId: 14, name: 'Good Day Freeze', price: 8000, qty: 1 },
    ],
    summaryItems: ['1x Cilok (Rp10.000)', '1x Good Day Freeze (Rp8.000)'],
  },
];

export const INITIAL_USERS: UserAccount[] = [
  { id: 1, name: 'Ibu Indah (Pemilik)', username: 'owner.indah', password: 'indah2026', role: 'Owner', active: true },
  { id: 2, name: 'Siti Aminah', username: 'kasir.siti', password: 'kasir2026', role: 'Karyawan', active: true },
  { id: 3, name: 'Budi Santoso', username: 'kasir.budi', password: 'kasir2026', role: 'Karyawan', active: true },
  { id: 4, name: 'Rina Kusuma', username: 'kasir.rina', password: 'kasir2026', role: 'Karyawan', active: true },
];

export function formatRp(amount: number): string {
  return 'Rp' + Math.abs(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
