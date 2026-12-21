import React, { useState } from 'react';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';

export const TransaksiBerhasilScreen: React.FC = () => {
  const { navigate, lastTransaction } = useApp();
  const [showReceipt, setShowReceipt] = useState(false);

  const trx = lastTransaction || {
    id: 'TRX-20261213-025',
    time: '21.28 WIB',
    dateLabel: '13 Des 2026',
    cashier: 'Siti',
    paymentMethod: 'Tunai' as const,
    total: 48000,
    cashReceived: 50000,
    change: 2000,
    items: [
      { productId: 16, name: 'Jus Alpukat', price: 15000, qty: 2 },
      { productId: 1, name: 'Cilok', price: 10000, qty: 1 },
      { productId: 13, name: 'Milo', price: 8000, qty: 1 },
    ],
    summaryItems: ['2x Jus Alpukat (Rp30.000)', '1x Cilok (Rp10.000)', '1x Milo (Rp8.000)'],
  };

  const method = trx.paymentMethod || 'Tunai';
  const isQris = method === 'QRIS';

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-page-margin py-gutter-xl bg-background text-on-background">
      <div className="w-full max-w-md flex flex-col gap-gutter-md">
        {/* Success Card */}
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter-lg shadow-sm text-center flex flex-col items-center gap-gutter-md no-print">
          <div className="w-16 h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-[36px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check_circle
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface">Transaksi Berhasil!</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {isQris
                ? 'Pembayaran QRIS telah terverifikasi dan dicatat ke sistem.'
                : 'Pembayaran tunai telah dicatat ke dalam sistem.'}
            </p>
          </div>

          {/* Ringkasan Pembayaran */}
          <div className="w-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm text-left">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">Nomor Transaksi</span>
              <span className="font-mono text-mono-md text-on-surface">{trx.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">Metode Pembayaran</span>
              <span
                className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full ${
                  isQris
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {method}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">Total Pembayaran</span>
              <span className="font-title text-title-md text-on-surface tabular-nums">{formatRp(trx.total)}</span>
            </div>
            {isQris ? (
              <div className="pt-gutter-xs border-t border-outline-variant flex items-center justify-between">
                <span className="font-title text-title-md text-secondary-text">Status</span>
                <span className="font-headline text-headline-md text-secondary-text">Lunas (QRIS)</span>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-on-surface-variant">Uang Diterima</span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    {formatRp(trx.cashReceived)}
                  </span>
                </div>
                <div className="pt-gutter-xs border-t border-outline-variant flex items-center justify-between">
                  <span className="font-title text-title-md text-secondary-text">Kembalian</span>
                  <span className="font-headline text-headline-md text-secondary-text tabular-nums">
                    {formatRp(trx.change)}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Actions */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowReceipt((prev) => !prev)}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">receipt</span>
              <span>Cetak Struk</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('pos')}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
              <span>Transaksi Baru</span>
            </button>
          </div>
        </section>

        {/* Struk Digital Preview */}
        {showReceipt && (
          <section className="bg-surface border border-dashed border-outline rounded-md p-gutter-md font-mono text-mono-md text-on-surface flex flex-col gap-gutter-xs">
            <div className="text-center pb-gutter-xs border-b border-dashed border-outline">
              <p className="font-bold">INDAH JUICE</p>
              <p className="text-body-sm text-on-surface-variant">Jl. Sunan Giri No. 66, Kebomas</p>
              <p className="text-body-sm text-on-surface-variant">
                {trx.dateLabel} • {trx.time.replace('.', ':')} • Kasir: {trx.cashier}
              </p>
              <p className="text-body-sm text-on-surface-variant">{trx.id}</p>
            </div>
            {trx.items.map((it) => (
              <div key={it.productId} className="flex justify-between">
                <span>
                  {it.qty}x {it.name}
                </span>
                <span className="tabular-nums">{formatRp(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="pt-gutter-xs border-t border-dashed border-outline flex justify-between font-bold">
              <span>TOTAL</span>
              <span className="tabular-nums">{formatRp(trx.total)}</span>
            </div>
            {isQris ? (
              <>
                <div className="flex justify-between">
                  <span>QRIS</span>
                  <span className="tabular-nums">{formatRp(trx.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>STATUS</span>
                  <span>LUNAS</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  <span>TUNAI</span>
                  <span className="tabular-nums">{formatRp(trx.cashReceived)}</span>
                </div>
                <div className="flex justify-between">
                  <span>KEMBALI</span>
                  <span className="tabular-nums">{formatRp(trx.change)}</span>
                </div>
              </>
            )}
            <p className="text-center text-body-sm text-on-surface-variant pt-gutter-xs">
              Terima kasih telah berkunjung!
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print mt-gutter-sm min-h-10 px-gutter-md rounded bg-surface-container text-on-surface font-label text-label-md hover:bg-surface-container-high inline-flex items-center justify-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>Print Struk</span>
            </button>
          </section>
        )}
      </div>
    </main>
  );
};
