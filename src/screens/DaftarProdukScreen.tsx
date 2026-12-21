import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { ProductVisual } from '../components/ProductVisual';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';
import { Product, ProductCategory } from '../types';

type CatFilter = 'Semua' | ProductCategory;

export const DaftarProdukScreen: React.FC = () => {
  const { navigate, products, deleteProduct } = useApp();
  const [search, setSearch] = useState('');
  const [currentCat, setCurrentCat] = useState<CatFilter>('Semua');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const countByCat = (cat: CatFilter) =>
    cat === 'Semua' ? products.length : products.filter((p) => p.cat === cat).length;

  const filtered = products.filter(
    (p) =>
      (currentCat === 'Semua' || p.cat === currentCat) &&
      p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const headerRight = (
    <button
      type="button"
      onClick={() => navigate('product-form', { productId: null })}
      className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-md py-gutter-xs rounded bg-primary text-on-primary shadow-sm hover:opacity-90"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        add_circle
      </span>
      <span className="font-label text-label-md">Tambah Produk</span>
    </button>
  );

  const resetSearch = () => {
    setSearch('');
    setCurrentCat('Semua');
  };

  return (
    <AppShell
      activeScreen="products"
      title="Daftar Produk"
      subtitle={`${products.length} Menu Resmi Indah Juice`}
      headerRight={headerRight}
      mainClassName="max-w-6xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      {/* Search & Category Filter */}
      <section className="flex flex-col sm:flex-row gap-gutter-sm items-stretch sm:items-center justify-between">
        <div className="relative flex items-center flex-1 max-w-md">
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
            placeholder="Cari produk (mis. Cilok, Nutrisari, Alpukat)..."
            className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-gutter-xs sm:pb-0">
          {(['Semua', 'Makanan', 'Minuman', 'Jus Buah'] as CatFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCurrentCat(cat)}
              className={`min-h-10 px-gutter-md py-gutter-xs rounded-full font-label text-label-md shrink-0 transition-colors ${
                currentCat === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-container'
              }`}
            >
              {cat} ({countByCat(cat)})
            </button>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      {filtered.length > 0 ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {filtered.map((p) => {
            const badgeClass =
              p.status === 'Tersedia'
                ? 'bg-success-container text-on-success-container'
                : p.status === 'Menipis'
                ? 'bg-accent-container text-on-accent-container'
                : 'bg-danger-container text-on-danger-container';
            const statusText =
              p.status === 'Habis' ? 'Produk Habis' : p.status === 'Menipis' ? 'Stok Menipis' : 'Tersedia';

            return (
              <article
                key={p.id}
                className="group bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md h-full"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <ProductVisual
                    name={p.name}
                    cat={p.cat}
                    imageUrl={p.imageUrl}
                    visualKey={p.visualKey}
                    size="card"
                    dimmed={p.status === 'Habis'}
                  />
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">{p.name}</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">{p.cat}</p>
                    </div>
                    <span className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${badgeClass} shrink-0`}>
                      {statusText}
                    </span>
                  </header>
                </div>
                <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <span className="font-title text-title-md text-primary-text tabular-nums">{formatRp(p.price)}</span>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => navigate('product-form', { productId: p.id })}
                      aria-label={`Edit ${p.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container text-on-surface hover:bg-surface-container-high"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      aria-label={`Hapus ${p.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded bg-danger-container text-on-danger-container hover:opacity-80"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="bg-surface border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[24px]">search_off</span>
          </span>
          <h2 className="font-title text-title-md text-on-surface">Tidak Ada Hasil Pencarian</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Produk yang Anda cari tidak ditemukan dalam daftar menu Indah Juice.
          </p>
          <button
            type="button"
            onClick={resetSearch}
            className="mt-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
          >
            Reset Pencarian
          </button>
        </section>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-page-margin">
          <div className="bg-surface border border-outline-variant rounded-lg p-gutter-lg max-w-sm w-full shadow-lg flex flex-col gap-gutter-md">
            <h3 className="font-title text-title-lg text-on-surface">Hapus Produk?</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Produk <strong className="text-on-surface">{deleteTarget.name}</strong> akan dihapus dari daftar aktif.
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded bg-surface border border-outline text-on-surface font-label text-label-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="min-h-[44px] rounded bg-danger text-on-danger font-label text-label-lg"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
