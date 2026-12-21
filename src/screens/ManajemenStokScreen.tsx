import React from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../store/AppContext';

export const ManajemenStokScreen: React.FC = () => {
  const { stockItems, stockHistory, adjustStock } = useApp();

  const alertItems = stockItems.filter((s) => s.qty <= s.min);

  const headerRight = (
    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-danger-container text-on-danger-container">
      {alertItems.length} Perlu Restok
    </span>
  );

  return (
    <AppShell
      activeScreen="stock"
      title="Manajemen Stok"
      subtitle="Pantau & Sesuaikan Persediaan"
      headerRight={headerRight}
      mainClassName="max-w-5xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      {/* Alert Stok Menipis */}
      {alertItems.length > 0 && (
        <section className="bg-accent-container border border-accent rounded-md p-gutter-md flex items-start gap-gutter-sm">
          <span className="material-symbols-outlined text-[22px] text-on-accent-container shrink-0">warning</span>
          <div>
            <h2 className="font-title text-title-md text-on-accent-container">Alert Stok Menipis & Habis</h2>
            <p className="font-body text-body-sm text-on-accent-container">
              Segera isi ulang{' '}
              {alertItems
                .map((it) => `${it.name.split(' (')[0]} (${it.qty})`)
                .join(', ')}{' '}
              sebelum jam sibuk malam.
            </p>
          </div>
        </section>
      )}

      {/* Stock Items */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {stockItems.map((s) => {
          const status = s.qty === 0 ? 'Habis' : s.qty <= s.min ? 'Menipis' : 'Aman';
          const badgeCls =
            status === 'Habis'
              ? 'bg-danger-container text-on-danger-container'
              : status === 'Menipis'
              ? 'bg-accent-container text-on-accent-container'
              : 'bg-success-container text-on-success-container';

          return (
            <article
              key={s.id}
              className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h3 className="font-title text-title-md text-on-surface">{s.name}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Minimum stok: {s.min} {s.unit}
                  </p>
                </div>
                <span className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${badgeCls}`}>
                  {status}
                </span>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {s.qty} <span className="text-body-sm font-body text-on-surface-variant">{s.unit}</span>
                </span>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => adjustStock(s.id, -1)}
                    aria-label={`Kurangi stok ${s.name}`}
                    className="w-10 h-10 rounded bg-surface-container text-on-surface font-label text-label-lg hover:bg-surface-container-high"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStock(s.id, 1)}
                    aria-label={`Tambah stok ${s.name}`}
                    className="w-10 h-10 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-container"
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Riwayat Perubahan Stok */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-lg text-on-surface">Riwayat Perubahan Stok</h2>
        <div className="divide-y divide-outline-variant">
          {stockHistory.map((h) => {
            const badgeCls =
              h.badgeType === 'Habis'
                ? 'bg-danger-container text-on-danger-container'
                : h.badgeType === 'Tambah'
                ? 'bg-success-container text-on-success-container'
                : 'bg-accent-container text-on-accent-container';

            return (
              <div key={h.id} className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-label text-label-md text-on-surface">{h.title}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{h.meta}</p>
                </div>
                <span className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full ${badgeCls}`}>
                  {h.badgeType}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
};
