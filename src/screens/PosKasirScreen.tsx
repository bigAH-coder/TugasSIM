import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { ProductVisual } from '../components/ProductVisual';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';
import { ProductCategory } from '../types';

type PosCatFilter = 'Semua' | ProductCategory;

export const PosKasirScreen: React.FC = () => {
  const {
    navigate,
    currentUser,
    products,
    cart,
    updateCartQty,
    clearCart,
    cartTotal,
    cartCount,
    cartItemsList,
  } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<PosCatFilter>('Semua');

  const cashierFirstName = currentUser?.name.split(' ')[0] || 'Siti';
  const filteredProducts = products.filter(
    (m) =>
      (category === 'Semua' || m.cat === category) &&
      m.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const headerRight = (
    <>
      <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container">
        Tunai / QRIS
      </span>
      <button
        type="button"
        onClick={() => navigate('transactions')}
        aria-label="Riwayat Transaksi"
        className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined text-[20px]">history</span>
      </button>
    </>
  );

  const mobileCartBar =
    cartCount > 0 ? (
      <div className="lg:hidden fixed bottom-14 inset-x-0 z-20 px-page-margin pb-gutter-xs no-print">
        <div className="bg-on-surface text-surface rounded-md p-gutter-sm shadow-lg flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-primary text-on-primary font-label text-label-md flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
            <div>
              <p className="font-body text-body-sm text-surface-container-high">Total Pesanan</p>
              <p className="font-title text-title-md text-surface tabular-nums">{formatRp(cartTotal)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('payment')}
            className="min-h-[40px] px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-gutter-xs"
          >
            <span>Bayar</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>
    ) : null;

  return (
    <AppShell
      activeScreen="pos"
      title="Kasir POS"
      subtitle={`Kasir: ${cashierFirstName === 'Ibu' ? 'Owner' : cashierFirstName} • Shift Sore–Malam`}
      headerRight={headerRight}
      bottomSlot={mobileCartBar}
      mainClassName="max-w-7xl pb-40 lg:pb-gutter-xl grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start"
    >
      {/* Left: Search, Categories, Menu Grid */}
      <div className="lg:col-span-2 flex flex-col gap-gutter-md">
        {/* Search */}
        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari menu (Cilok, Nutrisari, Jus)..."
            className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-gutter-xs">
          {(['Semua', 'Makanan', 'Minuman', 'Jus Buah'] as PosCatFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-10 px-gutter-md py-gutter-xs rounded-full font-label text-label-md shrink-0 transition-colors ${
                category === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-container'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg text-center">
            <p className="font-body text-body-md text-on-surface-variant">Menu tidak ditemukan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm items-stretch">
            {filteredProducts.map((item) => {
              const qty = cart[item.id] || 0;
              const isHabis = item.status === 'Habis';
              return (
                <article
                  key={item.id}
                  className={`group ${
                    isHabis
                      ? 'bg-surface-container-low border-outline-variant'
                      : qty > 0
                      ? 'bg-surface border-primary'
                      : 'bg-surface border-outline-variant hover:border-primary'
                  } border rounded-md p-gutter-sm shadow-sm flex flex-col justify-between gap-gutter-sm h-full transition-colors`}
                >
                  <button
                    type="button"
                    disabled={isHabis}
                    onClick={() => updateCartQty(item.id, 1)}
                    className={`text-left flex flex-col gap-gutter-xs w-full ${
                      isHabis ? 'cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <div className="relative w-full">
                      <ProductVisual
                        name={item.name}
                        cat={item.cat}
                        imageUrl={item.imageUrl}
                        visualKey={item.visualKey}
                        size="card"
                        dimmed={isHabis}
                      />
                      {qty > 0 && !isHabis && (
                        <span className="absolute top-2 right-2 min-w-6 h-6 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center shadow-sm tabular-nums">
                          {qty}x
                        </span>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-gutter-xs pt-gutter-xs">
                      <span className="font-body text-body-sm text-on-surface-variant">{item.cat}</span>
                      {isHabis ? (
                        <span className="font-label text-label-sm px-gutter-xs py-0.5 rounded bg-danger-container text-on-danger-container">
                          Habis
                        </span>
                      ) : item.status === 'Menipis' ? (
                        <span className="font-label text-label-sm px-gutter-xs py-0.5 rounded bg-accent-container text-on-accent-container">
                          Menipis
                        </span>
                      ) : null}
                    </div>
                    <h3 className="font-title text-title-md text-on-surface leading-snug">{item.name}</h3>
                    <p className="font-label text-label-lg text-primary-text tabular-nums">{formatRp(item.price)}</p>
                  </button>

                  {isHabis ? (
                    <button
                      type="button"
                      disabled
                      className="w-full min-h-10 rounded bg-surface-container text-on-surface-variant font-label text-label-md cursor-not-allowed"
                    >
                      Stok Habis
                    </button>
                  ) : qty > 0 ? (
                    <div className="flex items-center justify-between gap-gutter-xs bg-primary-container rounded p-1">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        aria-label={`Kurangi ${item.name}`}
                        className="w-8 h-8 rounded bg-surface text-on-surface font-label text-label-lg flex items-center justify-center hover:bg-surface-container"
                      >
                        -
                      </button>
                      <span className="font-label text-label-lg text-on-primary-container tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1)}
                        aria-label={`Tambah ${item.name}`}
                        className="w-8 h-8 rounded bg-surface border border-outline text-on-surface font-label text-label-lg flex items-center justify-center hover:bg-surface-container"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1)}
                      className="w-full min-h-10 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 flex items-center justify-center gap-gutter-xs"
                    >
                      <span className="material-symbols-outlined text-[18px]">add</span>
                      <span>Tambah</span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Desktop Cart Panel */}
      <aside className="hidden lg:flex flex-col bg-surface border border-outline-variant rounded-lg p-gutter-md shadow-sm sticky top-20 gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <h2 className="font-title text-title-lg text-on-surface">Keranjang Pesanan</h2>
          <button
            type="button"
            onClick={clearCart}
            className="font-label text-label-sm text-on-danger-container hover:underline"
          >
            Kosongkan
          </button>
        </div>

        <div className="flex flex-col gap-gutter-sm max-h-80 overflow-y-auto">
          {cartItemsList.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant py-gutter-md text-center">
              Keranjang masih kosong. Pilih menu di sebelah kiri.
            </p>
          ) : (
            cartItemsList.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              return (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-gutter-sm bg-surface-container-low rounded p-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <ProductVisual
                      name={item.name}
                      cat={prod?.cat || 'Minuman'}
                      imageUrl={prod?.imageUrl}
                      visualKey={prod?.visualKey}
                      size="thumb"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface truncate">{item.name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {formatRp(item.price)} x {item.qty}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, -1)}
                      aria-label={`Kurangi ${item.name}`}
                      className="w-7 h-7 rounded bg-surface border border-outline text-on-surface flex items-center justify-center hover:bg-surface-container"
                    >
                      -
                    </button>
                    <span className="font-label text-label-md tabular-nums w-5 text-center">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, 1)}
                      aria-label={`Tambah ${item.name}`}
                      className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center hover:opacity-90"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-on-surface-variant">Subtotal</span>
            <span className="font-title text-title-md text-on-surface tabular-nums">{formatRp(cartTotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-on-surface">Total Pembayaran</span>
            <span className="font-headline text-headline-md text-primary-text tabular-nums">{formatRp(cartTotal)}</span>
          </div>
          <button
            type="button"
            disabled={cartCount === 0}
            onClick={() => navigate('payment')}
            className="mt-gutter-sm w-full min-h-[48px] rounded bg-primary text-on-primary font-label text-label-lg flex items-center justify-center gap-gutter-xs shadow-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[20px]">payments</span>
            <span>Lanjut Pembayaran</span>
          </button>
        </div>
      </aside>
    </AppShell>
  );
};
