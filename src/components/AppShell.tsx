import React from 'react';
import { useApp } from '../store/AppContext';
import { AppScreen } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavItem {
  id: AppScreen;
  label: string;
  icon: string;
}

const SIDEBAR_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'pos', label: 'Transaksi POS', icon: 'point_of_sale' },
  { id: 'products', label: 'Daftar Produk', icon: 'local_cafe' },
  { id: 'stock', label: 'Manajemen Stok', icon: 'inventory_2' },
  { id: 'transactions', label: 'Riwayat Transaksi', icon: 'receipt_long' },
  { id: 'reports', label: 'Laporan Penjualan', icon: 'bar_chart' },
  { id: 'top-products', label: 'Produk Terlaris', icon: 'trending_up' },
  { id: 'users', label: 'Pengguna', icon: 'group' },
  { id: 'settings', label: 'Profil & Pengaturan', icon: 'settings' },
];

const MOBILE_NAV: { id: AppScreen; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Beranda', icon: 'dashboard' },
  { id: 'pos', label: 'Kasir', icon: 'point_of_sale' },
  { id: 'products', label: 'Produk', icon: 'local_cafe' },
  { id: 'stock', label: 'Stok', icon: 'inventory_2' },
  { id: 'reports', label: 'Laporan', icon: 'bar_chart' },
];

interface AppShellProps {
  activeScreen: AppScreen;
  title: string;
  subtitle: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  bottomSlot?: React.ReactNode;
  mainClassName?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  title,
  subtitle,
  headerRight,
  children,
  bottomSlot,
  mainClassName = 'max-w-6xl pb-24 lg:pb-gutter-xl flex flex-col gap-section',
}) => {
  const { navigate } = useApp();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 min-h-screen bg-surface border-r border-outline-variant z-30 no-print">
        <div className="p-gutter-md border-b border-outline-variant flex items-center gap-gutter-sm">
          <BrandLogo className="w-10 h-10 rounded object-cover border border-outline-variant" />
          <div>
            <p className="font-title text-title-md text-on-surface">INDAH JUICE</p>
            <p className="font-body text-body-sm text-on-surface-variant">15.00–00.00 WIB</p>
          </div>
        </div>
        <nav className="flex-1 p-gutter-sm flex flex-col gap-gutter-xs overflow-y-auto" aria-label="Menu Utama">
          {SIDEBAR_NAV.map((item) => {
            const isActive =
              activeScreen === item.id ||
              (item.id === 'reports' && activeScreen === 'top-products' && false);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full text-left flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-100 whitespace-nowrap ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-sm no-print">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <BrandLogo className="w-9 h-9 rounded object-cover border border-outline-variant lg:hidden shrink-0" />
            <div className="min-w-0">
              <h1 className="font-title text-title-lg text-on-surface truncate">{title}</h1>
              <p className="font-body text-body-sm text-on-surface-variant truncate">{subtitle}</p>
            </div>
          </div>
          {headerRight && <div className="flex items-center gap-gutter-sm shrink-0">{headerRight}</div>}
        </header>

        {/* Main Content */}
        <main className={`flex-1 p-page-margin w-full mx-auto ${mainClassName}`}>{children}</main>
      </div>

      {bottomSlot}

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-outline-variant grid grid-cols-5 no-print"
        aria-label="Navigasi Bawah"
      >
        {MOBILE_NAV.map((item) => {
          const isActive =
            activeScreen === item.id ||
            (item.id === 'reports' && activeScreen === 'top-products');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center py-gutter-sm transition-colors ${
                isActive ? 'text-primary-text' : 'text-on-surface-variant'
              }`}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span className="font-label text-label-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
