import React, { useState } from 'react';
import { QrisQrCode } from '../components/QrisQrCode';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';
import { PaymentMethod } from '../types';

export const PembayaranTunaiScreen: React.FC = () => {
  const { navigate, cartItemsList, cartTotal, cartCount, nextTransactionId, completePayment } = useApp();

  const effectiveItems =
    cartItemsList.length > 0
      ? cartItemsList
      : [
          { productId: 16, name: 'Jus Alpukat', price: 15000, qty: 2 },
          { productId: 1, name: 'Cilok', price: 10000, qty: 1 },
          { productId: 13, name: 'Milo', price: 8000, qty: 1 },
        ];
  const totalDue = cartItemsList.length > 0 ? cartTotal : 48000;
  const itemCount = cartItemsList.length > 0 ? cartCount : 4;

  const [method, setMethod] = useState<PaymentMethod>('Tunai');
  const defaultCash = totalDue <= 50000 ? 50000 : Math.ceil(totalDue / 10000) * 10000;
  const [cashStr, setCashStr] = useState(String(defaultCash));
  const [qrisScanned, setQrisScanned] = useState(false);

  const cashValue = parseInt(cashStr, 10) || 0;
  const diff = cashValue - totalDue;
  const isUnderpaid = method === 'Tunai' && diff < 0;

  const quickUnderpay = Math.max(0, totalDue - 8000);
  const bigNote = totalDue <= 100000 ? 100000 : Math.ceil(totalDue / 50000) * 50000;

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin py-gutter-sm">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('pos')}
              aria-label="Kembali ke Kasir POS"
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <div>
              <h1 className="font-title text-title-lg text-on-surface">Pembayaran {method}</h1>
              <p className="font-mono text-mono-md text-on-surface-variant">{nextTransactionId}</p>
            </div>
          </div>
          <span
            className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
              method === 'QRIS'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-success-container text-on-success-container'
            }`}
          >
            {method}
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-page-margin py-gutter-lg flex flex-col gap-gutter-md">
        {/* Ringkasan Pesanan */}
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between pb-gutter-xs border-b border-outline-variant">
            <h2 className="font-title text-title-md text-on-surface">Rincian Pesanan</h2>
            <span className="font-body text-body-sm text-on-surface-variant">{itemCount} item</span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            {effectiveItems.map((it) => (
              <div key={it.productId} className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface">
                  {it.qty}x {it.name}
                </span>
                <span className="font-body text-body-md text-on-surface tabular-nums">
                  {formatRp(it.price * it.qty)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
            <span className="font-title text-title-md text-on-surface">Total Bayar</span>
            <span className="font-headline text-headline-lg text-primary-text tabular-nums">{formatRp(totalDue)}</span>
          </div>
        </section>

        {/* Pilih Metode Pembayaran */}
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter-md shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Metode Pembayaran</span>
            <div className="grid grid-cols-2 gap-gutter-sm p-1 bg-surface-container rounded">
              <button
                type="button"
                onClick={() => setMethod('Tunai')}
                className={`min-h-[44px] px-gutter-md rounded-sm font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors ${
                  method === 'Tunai'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">payments</span>
                <span>Tunai</span>
              </button>
              <button
                type="button"
                onClick={() => setMethod('QRIS')}
                className={`min-h-[44px] px-gutter-md rounded-sm font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors ${
                  method === 'QRIS'
                    ? 'bg-surface text-primary-text shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                <span>QRIS</span>
              </button>
            </div>
          </div>

          {method === 'Tunai' ? (
            <>
              {/* Input Uang Diterima */}
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Uang Diterima (Rp)</span>
                <div className="relative flex items-center">
                  <span className="font-title text-title-md text-on-surface-variant absolute left-3">Rp</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={cashStr}
                    onChange={(e) => setCashStr(e.target.value)}
                    className="w-full min-h-[52px] pl-11 pr-gutter-md py-gutter-sm rounded bg-surface border border-outline font-headline text-headline-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
              </label>

              {/* Quick Cash Chips */}
              <div className="flex flex-wrap gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => setCashStr(String(totalDue))}
                  className={`min-h-10 px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors ${
                    cashValue === totalDue
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  Uang Pas
                </button>
                <button
                  type="button"
                  onClick={() => setCashStr(String(defaultCash))}
                  className={`min-h-10 px-gutter-md py-gutter-xs rounded-full font-label text-label-md tabular-nums transition-colors ${
                    cashValue === defaultCash && cashValue !== totalDue
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {formatRp(defaultCash)}
                </button>
                {bigNote !== defaultCash && (
                  <button
                    type="button"
                    onClick={() => setCashStr(String(bigNote))}
                    className={`min-h-10 px-gutter-md py-gutter-xs rounded-full font-label text-label-md tabular-nums transition-colors ${
                      cashValue === bigNote
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {formatRp(bigNote)}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCashStr(String(quickUnderpay))}
                  className="min-h-10 px-gutter-md py-gutter-xs rounded-full bg-danger-container text-on-danger-container font-label text-label-md tabular-nums"
                >
                  Simulasi Kurang ({formatRp(quickUnderpay)})
                </button>
              </div>

              {/* Pembayaran Kurang Alert */}
              {isUnderpaid && (
                <div
                  role="alert"
                  className="bg-danger-container border border-danger rounded p-gutter-sm flex items-start gap-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[20px] text-on-danger-container shrink-0">error</span>
                  <div>
                    <p className="font-label text-label-md text-on-danger-container">Pembayaran Kurang</p>
                    <p className="font-body text-body-sm text-on-danger-container">
                      Uang diterima kurang {formatRp(Math.abs(diff))} dari total tagihan.
                    </p>
                  </div>
                </div>
              )}

              {/* Uang Kembalian Otomatis */}
              {!isUnderpaid && (
                <div className="bg-success-container rounded-md p-gutter-md flex items-center justify-between">
                  <span className="font-title text-title-md text-on-success-container">Uang Kembalian</span>
                  <span className="font-headline text-headline-lg text-on-success-container tabular-nums">
                    {formatRp(diff)}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-gutter-md bg-surface-container-low border border-outline-variant rounded-md p-gutter-md text-center">
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-title-md text-on-surface">Scan QRIS untuk Membayar</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Mendukung GoPay, OVO, DANA, ShopeePay, dan Mobile Banking
                </p>
              </div>

              <QrisQrCode seedText={`${nextTransactionId}-${totalDue}`} />

              <div className="w-full flex items-center justify-between bg-surface border border-outline-variant rounded p-gutter-sm">
                <span className="font-body text-body-sm text-on-surface-variant">Nominal QRIS</span>
                <span className="font-headline text-headline-md text-primary-text tabular-nums">
                  {formatRp(totalDue)}
                </span>
              </div>

              <div className="w-full flex items-center justify-between gap-gutter-sm">
                <span
                  className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
                    qrisScanned
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-accent-container text-on-accent-container'
                  }`}
                >
                  {qrisScanned ? 'Pembayaran Terdeteksi' : 'Menunggu Scan Pelanggan'}
                </span>
                <button
                  type="button"
                  onClick={() => setQrisScanned((prev) => !prev)}
                  className="font-label text-label-sm text-primary-text hover:underline"
                >
                  {qrisScanned ? 'Reset Status' : 'Simulasi Scan Berhasil'}
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('pos')}
              className="inline-flex items-center justify-center min-h-[48px] px-gutter-md rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-container"
            >
              Ubah Pesanan
            </button>
            <button
              type="button"
              disabled={isUnderpaid}
              onClick={() => completePayment(method, method === 'Tunai' ? cashValue : totalDue)}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <span>{method === 'QRIS' ? 'Konfirmasi QRIS Lunas' : 'Konfirmasi Bayar'}</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
