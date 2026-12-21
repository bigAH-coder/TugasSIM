import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';

type PeriodKey = 'harian' | 'mingguan' | 'bulanan';

export const LaporanPenjualanScreen: React.FC = () => {
  const { todaySalesTotal, todayTrxCount, todayItemsSold, navigate } = useApp();
  const [period, setPeriod] = useState<PeriodKey>('harian');
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const deltaSales = todaySalesTotal - 325000;
  const deltaTrx = todayTrxCount - 24;
  const deltaItems = todayItemsSold - 38;

  const periodConfig: Record<
    PeriodKey,
    {
      sales: string;
      trx: string;
      items: string;
      title: string;
      bars: { label: string; value: string; height: string; active?: boolean }[];
      categories: { name: string; sold: number; revenue: number }[];
    }
  > = {
    harian: {
      sales: formatRp(todaySalesTotal),
      trx: String(todayTrxCount),
      items: `${todayItemsSold} porsi`,
      title: 'Grafik Penjualan Harian (15.00–00.00 WIB)',
      bars: [
        { label: '15–17', value: '35rb', height: '32%' },
        { label: '17–19', value: '65rb', height: '58%' },
        { label: '19–21', value: `${110 + Math.round(deltaSales / 1000)}rb`, height: '92%', active: true },
        { label: '21–23', value: '75rb', height: '65%' },
        { label: '23–00', value: '40rb', height: '38%' },
      ],
      categories: [
        { name: 'Jus Buah', sold: 12 + deltaItems, revenue: 180000 + deltaSales },
        { name: 'Makanan', sold: 8, revenue: 80000 },
        { name: 'Minuman', sold: 18, revenue: 65000 },
      ],
    },
    mingguan: {
      sales: formatRp(2175000 + deltaSales),
      trx: String(162 + deltaTrx),
      items: `${254 + deltaItems} porsi`,
      title: 'Grafik Penjualan Mingguan',
      bars: [
        { label: 'Sen–Sel', value: '545rb', height: '62%' },
        { label: 'Rab', value: '310rb', height: '48%' },
        { label: 'Kam–Jum', value: '635rb', height: '78%' },
        { label: 'Sabtu', value: '360rb', height: '86%', active: true },
        { label: 'Minggu', value: `${325 + Math.round(deltaSales / 1000)}rb`, height: '74%' },
      ],
      categories: [
        { name: 'Jus Buah', sold: 84 + deltaItems, revenue: 1260000 + deltaSales },
        { name: 'Makanan', sold: 54, revenue: 540000 },
        { name: 'Minuman', sold: 116, revenue: 375000 },
      ],
    },
    bulanan: {
      sales: formatRp(9120000 + deltaSales),
      trx: String(684 + deltaTrx),
      items: `${(1080 + deltaItems).toLocaleString('id-ID')} porsi`,
      title: 'Grafik Penjualan Bulanan',
      bars: [
        { label: 'Mg 1', value: '2.1jt', height: '70%' },
        { label: 'Mg 2', value: '2.3jt', height: '80%' },
        { label: 'Mg 3', value: '2.5jt', height: '92%', active: true },
        { label: 'Mg 4', value: '2.2jt', height: '76%' },
        { label: 'Bonus', value: '120rb', height: '24%' },
      ],
      categories: [
        { name: 'Jus Buah', sold: 360 + deltaItems, revenue: 5400000 + deltaSales },
        { name: 'Makanan', sold: 215, revenue: 2150000 },
        { name: 'Minuman', sold: 505, revenue: 1570000 },
      ],
    },
  };

  const currentData = periodConfig[period];

  const handleExport = (fmt: 'PDF' | 'Excel') => {
    setExportMsg(`Laporan Penjualan Indah Juice (${fmt}) berhasil disiapkan.`);
    if (fmt === 'Excel') {
      const csvRows = [
        ['Periode', 'Kategori', 'Terjual', 'Pendapatan'],
        ...currentData.categories.map((c) => [period, c.name, String(c.sold), String(c.revenue)]),
      ];
      const csvContent = csvRows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `laporan-indah-juice-${period}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      window.print();
    }
  };

  const headerRight = (
    <div className="flex items-center gap-gutter-xs">
      <button
        type="button"
        onClick={() => handleExport('PDF')}
        className="min-h-10 px-gutter-sm py-gutter-xs rounded bg-surface border border-outline text-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-surface-container"
      >
        <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
        <span>Export PDF</span>
      </button>
      <button
        type="button"
        onClick={() => handleExport('Excel')}
        className="min-h-10 px-gutter-sm py-gutter-xs rounded bg-secondary text-on-secondary font-label text-label-md inline-flex items-center gap-gutter-xs hover:opacity-90"
      >
        <span className="material-symbols-outlined text-[18px]">table_view</span>
        <span>Export Excel</span>
      </button>
    </div>
  );

  return (
    <AppShell
      activeScreen="reports"
      title="Laporan Penjualan"
      subtitle="Rekapitulasi Otomatis Pendapatan"
      headerRight={headerRight}
      mainClassName="max-w-5xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      {/* Export Toast */}
      {exportMsg && (
        <div
          role="status"
          className="bg-success-container border border-secondary rounded-md p-gutter-sm flex items-center justify-between gap-gutter-sm no-print"
        >
          <span className="font-label text-label-md text-on-success-container">{exportMsg}</span>
          <button
            type="button"
            onClick={() => setExportMsg(null)}
            className="text-on-success-container font-label text-label-sm"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Period Filter & Link to Riwayat */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-sm no-print">
        <div className="flex items-center gap-gutter-xs">
          {(
            [
              { key: 'harian', label: 'Harian' },
              { key: 'mingguan', label: 'Mingguan' },
              { key: 'bulanan', label: 'Bulanan' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPeriod(item.key)}
              className={`min-h-[40px] px-gutter-md rounded-full font-label text-label-md transition-colors ${
                period === item.key
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-container'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => navigate('transactions')}
          className="min-h-[40px] px-gutter-md rounded bg-surface border border-outline text-primary-text font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-surface-container whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">receipt_long</span>
          <span>Laporan Riwayat Transaksi</span>
        </button>
      </section>

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Total Penjualan</span>
          <p className="font-headline text-headline-lg text-primary-text tabular-nums">{currentData.sales}</p>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Jumlah Transaksi</span>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">{currentData.trx}</p>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Produk Terjual</span>
          <p className="font-headline text-headline-lg text-secondary-text tabular-nums">{currentData.items}</p>
        </article>
      </section>

      {/* Grafik Penjualan */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg text-on-surface">{currentData.title}</h2>
        <div className="grid grid-cols-5 gap-gutter-sm items-end h-44 pt-gutter-md border-b border-outline-variant pb-gutter-xs">
          {currentData.bars.map((bar) => (
            <div key={bar.label} className="flex flex-col items-center gap-gutter-xs h-full justify-end">
              <span
                className={`font-label text-label-sm tabular-nums ${
                  bar.active ? 'text-primary-text' : 'text-on-surface-variant'
                }`}
              >
                {bar.value}
              </span>
              <div
                className={`w-full max-w-[40px] rounded-t ${bar.active ? 'bg-primary' : 'bg-primary-container'}`}
                style={{ height: bar.height }}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-gutter-sm text-center">
          {currentData.bars.map((bar) => (
            <span
              key={bar.label}
              className={`font-label text-label-sm ${bar.active ? 'text-primary-text' : 'text-on-surface-variant'}`}
            >
              {bar.label}
            </span>
          ))}
        </div>
      </section>

      {/* Ringkasan per Kategori */}
      <section className="bg-surface border border-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="p-gutter-md border-b border-outline-variant">
          <h2 className="font-title text-title-lg text-on-surface">Ringkasan Penjualan per Kategori</h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                Kategori
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right"
              >
                Terjual
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right"
              >
                Pendapatan
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {currentData.categories.map((cat) => (
              <tr key={cat.name}>
                <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">{cat.name}</td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface text-right tabular-nums">
                  {cat.sold}
                </td>
                <td className="px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface text-right tabular-nums">
                  {formatRp(cat.revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
};
