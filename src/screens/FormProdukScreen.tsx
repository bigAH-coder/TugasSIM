import React, { useState } from 'react';
import { ProductVisual } from '../components/ProductVisual';
import { useApp } from '../store/AppContext';
import { ProductCategory, ProductStatus } from '../types';

const VISUAL_PRESETS = [
  { key: '', label: 'Otomatis' },
  { key: 'alpukat', label: 'Alpukat' },
  { key: 'mangga', label: 'Mangga' },
  { key: 'jambu', label: 'Jambu' },
  { key: 'jeruk', label: 'Jeruk' },
  { key: 'melon', label: 'Melon' },
  { key: 'stroberi', label: 'Stroberi' },
  { key: 'buah naga', label: 'Buah Naga' },
  { key: 'milo', label: 'Cokelat' },
  { key: 'cappuccino', label: 'Kopi' },
  { key: 'teh', label: 'Es Teh' },
  { key: 'cilok', label: 'Cilok' },
  { key: 'jasuke', label: 'Jagung' },
];

export const FormProdukScreen: React.FC = () => {
  const { navigate, products, editingProductId, saveProduct } = useApp();
  const existing = editingProductId ? products.find((p) => p.id === editingProductId) : null;

  const [name, setName] = useState(existing ? existing.name : '');
  const [cat, setCat] = useState<ProductCategory>(existing ? existing.cat : 'Jus Buah');
  const [priceStr, setPriceStr] = useState(existing ? String(existing.price) : '15000');
  const [status, setStatus] = useState<ProductStatus>(existing ? existing.status : 'Tersedia');
  const [visualKey, setVisualKey] = useState(existing?.visualKey || '');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedPrice = parseInt(priceStr, 10);
    if (!trimmedName || isNaN(parsedPrice) || parsedPrice <= 0) {
      setError(true);
      return;
    }
    setError(false);
    saveProduct({
      id: existing?.id,
      name: trimmedName,
      cat,
      price: parsedPrice,
      status,
      visualKey: visualKey || undefined,
    });
    navigate('products');
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin py-gutter-sm">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('products')}
              aria-label="Kembali ke Daftar Produk"
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <div>
              <h1 className="font-title text-title-lg text-on-surface">
                {existing ? 'Edit Produk' : 'Tambah / Edit Produk'}
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">Khusus Hak Akses Pemilik (Owner)</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-page-margin py-gutter-lg flex flex-col gap-gutter-md">
        {/* Validation Error Banner */}
        {error && (
          <div role="alert" className="bg-danger-container border border-danger rounded-md p-gutter-md flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-on-danger-container shrink-0">error</span>
            <p className="font-body text-body-sm text-on-danger-container">
              Lengkapi nama produk dan harga jual dengan benar.
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          {/* Live Visual Preview */}
          <div className="flex flex-col items-center gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
            <ProductVisual
              name={name || 'Produk Baru'}
              cat={cat}
              imageUrl={existing?.imageUrl}
              visualKey={visualKey || undefined}
              size="preview"
              dimmed={status === 'Habis'}
            />
            <div className="w-full flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Pilih Tampilan Visual:</span>
              <div className="flex flex-wrap gap-gutter-xs">
                {VISUAL_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setVisualKey(preset.key)}
                    className={`px-gutter-sm py-1 rounded-full font-label text-label-sm transition-colors ${
                      visualKey === preset.key
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Nama Produk */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Nama Produk</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Jus Alpukat"
              className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>

          {/* Kategori */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Kategori Produk</span>
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value as ProductCategory)}
              className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="Makanan">Makanan</option>
              <option value="Minuman">Minuman</option>
              <option value="Jus Buah">Jus Buah</option>
            </select>
          </label>

          {/* Harga */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Harga Jual (Rp)</span>
            <div className="relative flex items-center">
              <span className="font-label text-label-md text-on-surface-variant absolute left-3">Rp</span>
              <input
                type="number"
                inputMode="numeric"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                min={1000}
                step={500}
                className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              Perubahan harga hanya dapat disimpan oleh Owner.
            </span>
          </label>

          {/* Status */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Status Ketersediaan</span>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline bg-surface-container-low cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Tersedia"
                  checked={status === 'Tersedia' || status === 'Menipis'}
                  onChange={() => setStatus('Tersedia')}
                  className="text-primary focus:ring-primary"
                />
                <span className="font-label text-label-md text-on-surface">Tersedia</span>
              </label>
              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline bg-surface-container-low cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Habis"
                  checked={status === 'Habis'}
                  onChange={() => setStatus('Habis')}
                  className="text-danger focus:ring-danger"
                />
                <span className="font-label text-label-md text-on-surface">Habis</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <button
              type="button"
              onClick={() => navigate('products')}
              className="inline-flex items-center justify-center min-h-[48px] px-gutter-md py-gutter-sm rounded bg-surface border border-outline text-on-surface hover:bg-surface-container font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary shadow-sm hover:opacity-90 font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                save
              </span>
              <span>Simpan</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
