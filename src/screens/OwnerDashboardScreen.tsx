import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { ProductVisual } from '../components/ProductVisual';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';

type DashState = 'normal' | 'loading' | 'empty';

export const OwnerDashboardScreen: React.FC = () => {
  const {
    navigate,
    currentUser,
    isOffline,
    toggleOffline,
    products,
    stockItems,
    stockHistory,
    transactions,
    todaySalesTotal,
    todayTrxCount,
  } = useApp();

  const [dashState, setDashState] = useState<DashState>('normal');

  const activeProductsCount = products.filter((p) => p.status !== 'Habis').length;
  const outOfStockCount = products.length - activeProductsCount;
  const lowOrEmptyStock = stockItems.filter((s) => s.qty <= s.min);

  const weeklyBars = [
    { day: 'Sen', label: '260rb', height: '65%', active: false },
    { day: 'Sel', label: '285rb', height: '72%', active: false },
    { day: 'Rab', label: '310rb', height: '78%', active: false },
    { day: 'Kam', label: '295rb', height: '74%', active: false },
    { day: 'Jum', label: '340rb', height: '85%', active: false },
    { day: 'Sab', label: '360rb', height: '90%', active: false },
    {
      day: 'Min',
      label: `${Math.round(todaySalesTotal / 1000)}rb`,
      height: `${Math.min(100, Math.max(70, Math.round((todaySalesTotal / 400000) * 100)))}%`,
      active: true,
    },
  ];

  const headerRight = (
    <>
      <button
        type="button"
        onClick={toggleOffline}
        className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm transition-colors ${
          isOffline
            ? 'bg-danger-container text-on-danger-container'
            : 'bg-success-container text-on-success-container'
        }`}
      >
        <span className={`w-2 h-2 rounded-full ${isOffline ? 'bg-danger' : 'bg-secondary'}`} />
        <span>{isOffline ? 'Offline' : 'Online'}</span>
      </button>
      <button
        type="button"
        onClick={() => navigate('settings')}
        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
      >
        <span className="material-symbols-outlined text-[16px]">shield_person</span>
        <span>{currentUser?.role || 'Owner'}</span>
      </button>
    </>
  );

  const lowStockSummaryText =
    lowOrEmptyStock.length > 0
      ? lowOrEmptyStock
          .map((item) => {
            const shortName = item.name.split(' (')[0];
            return item.qty === 0 ? `${shortName} (habis)` : `${shortName} (sisa ${item.qty} ${item.unit})`;
          })
          .join(', ') + '.'
      : 'Semua bahan utama dalam kondisi aman.';

  const latestTrx1 = transactions[0];
  const latestTrx2 = transactions[1];
  const latestStock = stockHistory[0];

  return (
    <AppShell
      activeScreen="dashboard"
      title="Dashboard Pemilik"
      subtitle="Ringkasan Operasional Hari Ini"
      headerRight={headerRight}
    >
      {/* Internet Offline Edge Case Banner */}
      {isOffline && (
        <div role="alert" className="bg-danger-container border border-danger rounded-md p-gutter-md flex items-start justify-between gap-gutter-sm">
          <div className="flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-on-danger-container shrink-0">wifi_off</span>
            <div>
              <p className="font-label text-label-md text-on-danger-container">Koneksi Internet Terputus</p>
              <p className="font-body text-body-sm text-on-danger-container">
                Catat transaksi secara manual sementara dan sinkronkan kembali saat jaringan tersedia.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleOffline}
            className="px-gutter-sm py-gutter-xs rounded bg-surface text-on-surface font-label text-label-sm shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Edge Case State Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm bg-surface border border-outline-variant rounded-md px-gutter-md py-gutter-sm">
        <span className="font-label text-label-sm text-on-surface-variant">Tampilan State:</span>
        <div className="flex flex-wrap gap-gutter-xs">
          {(
            [
              { key: 'normal', label: 'Normal' },
              { key: 'loading', label: 'Loading' },
              { key: 'empty', label: 'Data Kosong' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setDashState(item.key)}
              className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm transition-colors ${
                dashState === item.key
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton State */}
      {dashState === 'loading' && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="bg-surface border border-outline-variant rounded-md p-gutter-md h-28 animate-pulse flex flex-col justify-between"
            >
              <div className="h-3 w-24 bg-surface-container-high rounded" />
              <div className="h-6 w-28 bg-surface-container-high rounded" />
            </div>
          ))}
        </section>
      )}

      {/* Empty State */}
      {dashState === 'empty' && (
        <section className="bg-surface border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[24px]">storefront</span>
          </span>
          <h2 className="font-title text-title-md text-on-surface">Belum Ada Transaksi Hari Ini</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-sm">
            Operasional dibuka pukul 15.00 WIB. Mulai catat pesanan pertama melalui layar Kasir POS.
          </p>
          <button
            type="button"
            onClick={() => navigate('pos')}
            className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-[18px]">point_of_sale</span>
            <span>Buka Kasir POS</span>
          </button>
        </section>
      )}

      {/* Normal Dashboard Content */}
      {dashState === 'normal' && (
        <div className="flex flex-col gap-section">
          {/* KPI Cards (4) */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Penjualan Hari Ini</span>
                <span className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                </span>
              </div>
              <div>
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{formatRp(todaySalesTotal)}</p>
                <p className="font-body text-body-sm text-secondary-text">+8,3% vs rata-rata</p>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Total Transaksi</span>
                <span className="w-8 h-8 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                </span>
              </div>
              <div>
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{todayTrxCount}</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {transactions.some((t) => t.paymentMethod === 'QRIS')
                    ? `${todayTrxCount - transactions.filter((t) => t.paymentMethod === 'QRIS').length} Tunai • ${transactions.filter((t) => t.paymentMethod === 'QRIS').length} QRIS`
                    : 'Tunai & QRIS Aktif'}
                </p>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Produk Aktif</span>
                <span className="w-8 h-8 rounded bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">local_cafe</span>
                </span>
              </div>
              <div>
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {activeProductsCount} / {products.length}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {outOfStockCount > 0 ? `${outOfStockCount} menu habis` : 'Semua menu siap'}
                </p>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Stok Menipis</span>
                <span className="w-8 h-8 rounded bg-danger-container text-on-danger-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">warning</span>
                </span>
              </div>
              <div>
                <p className="font-headline text-headline-lg text-on-danger-container tabular-nums">
                  {lowOrEmptyStock.length} Item
                </p>
                <p className="font-body text-body-sm text-on-danger-container">
                  {lowOrEmptyStock.length > 0 ? 'Perlu restok segera' : 'Persediaan aman'}
                </p>
              </div>
            </article>
          </section>

          {/* Alert Stok Menipis */}
          {lowOrEmptyStock.length > 0 && (
            <section className="bg-accent-container border border-accent rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-[22px] text-on-accent-container shrink-0 mt-0.5">
                  inventory_2
                </span>
                <div>
                  <h2 className="font-title text-title-md text-on-accent-container">Peringatan Stok Menipis</h2>
                  <p className="font-body text-body-sm text-on-accent-container">{lowStockSummaryText}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('stock')}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded bg-surface text-on-surface font-label text-label-md shrink-0 hover:bg-surface-container"
              >
                Kelola Stok
              </button>
            </section>
          )}

          {/* Chart & Top Products Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
            {/* Grafik Penjualan Mingguan */}
            <section className="lg:col-span-2 bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-title text-title-lg text-on-surface">Grafik Penjualan 7 Hari</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Rata-rata Rp300.000/hari (15.00–00.00 WIB)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('reports')}
                  className="font-label text-label-md text-primary-text hover:underline"
                >
                  Detail Laporan
                </button>
              </div>

              {/* Bar Chart */}
              <div className="grid grid-cols-7 gap-gutter-sm items-end h-44 pt-gutter-md border-b border-outline-variant pb-gutter-xs">
                {weeklyBars.map((bar) => (
                  <div key={bar.day} className="flex flex-col items-center gap-gutter-xs h-full justify-end">
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        bar.active ? 'text-primary-text' : 'text-on-surface-variant'
                      }`}
                    >
                      {bar.label}
                    </span>
                    <div
                      className={`w-full max-w-[32px] rounded-t ${bar.active ? 'bg-primary' : 'bg-primary-container'}`}
                      style={{ height: bar.height }}
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-gutter-sm text-center">
                {weeklyBars.map((bar) => (
                  <span
                    key={bar.day}
                    className={`font-label text-label-sm ${bar.active ? 'text-primary-text' : 'text-on-surface-variant'}`}
                  >
                    {bar.day}
                  </span>
                ))}
              </div>
            </section>

            {/* Produk Terlaris */}
            <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-lg text-on-surface">Produk Terlaris</h2>
                <button
                  type="button"
                  onClick={() => navigate('top-products')}
                  className="font-label text-label-md text-primary-text hover:underline"
                >
                  Lihat Semua
                </button>
              </div>
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-surface-container-low">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <ProductVisual name="Jus Alpukat" cat="Jus Buah" size="thumb" />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">Jus Alpukat</p>
                      <p className="font-body text-body-sm text-on-surface-variant">Jus Buah • Rp15.000</p>
                    </div>
                  </div>
                  <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container tabular-nums shrink-0">
                    9 terjual
                  </span>
                </div>
                <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-surface-container-low">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <ProductVisual name="Cilok" cat="Makanan" size="thumb" />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">Cilok</p>
                      <p className="font-body text-body-sm text-on-surface-variant">Makanan • Rp10.000</p>
                    </div>
                  </div>
                  <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container tabular-nums shrink-0">
                    8 terjual
                  </span>
                </div>
                <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-surface-container-low">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <ProductVisual name="Es Teh" cat="Minuman" size="thumb" />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">Es Teh</p>
                      <p className="font-body text-body-sm text-on-surface-variant">Minuman • Rp5.000</p>
                    </div>
                  </div>
                  <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-accent-container text-on-accent-container tabular-nums shrink-0">
                    7 terjual
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Aktivitas Terbaru */}
          <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">Aktivitas Terbaru</h2>
              <button
                type="button"
                onClick={() => navigate('transactions')}
                className="font-label text-label-md text-primary-text hover:underline"
              >
                Semua Transaksi
              </button>
            </div>
            <div className="divide-y divide-outline-variant">
              {latestTrx1 && (
                <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-9 h-9 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        {latestTrx1.id} • Kasir {latestTrx1.cashier}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {latestTrx1.items.map((it) => `${it.name} (${it.qty})`).join(', ')} • {latestTrx1.time}
                      </p>
                    </div>
                  </div>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {formatRp(latestTrx1.total)}
                  </span>
                </div>
              )}

              {latestStock && (
                <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-9 h-9 rounded-full bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">inventory</span>
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-on-surface">Penyesuaian Stok • {latestStock.title}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">{latestStock.meta}</p>
                    </div>
                  </div>
                  <span
                    className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
                      latestStock.badgeType === 'Habis'
                        ? 'bg-danger-container text-on-danger-container'
                        : latestStock.badgeType === 'Tambah'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-accent-container text-on-accent-container'
                    }`}
                  >
                    {latestStock.badgeType}
                  </span>
                </div>
              )}

              {latestTrx2 && (
                <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-9 h-9 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        {latestTrx2.id} • Kasir {latestTrx2.cashier}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {latestTrx2.items.map((it) => `${it.name} (${it.qty})`).join(', ')} • {latestTrx2.time}
                      </p>
                    </div>
                  </div>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {formatRp(latestTrx2.total)}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
};
