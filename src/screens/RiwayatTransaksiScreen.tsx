import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { formatRp } from '../data/seed';
import { useApp } from '../store/AppContext';
import { PaymentMethod, Transaction } from '../types';

type SortField = 'time' | 'total' | 'items';
type SortDir = 'asc' | 'desc';
type ChartMetric = 'amount' | 'count';

interface TimeBucket {
  key: string;
  label: string;
  rangeLabel: string;
  tunaiTotal: number;
  qrisTotal: number;
  tunaiCount: number;
  qrisCount: number;
}

function parseHourFromTime(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2})[.:](\d{2})/);
  if (!match) return 19;
  return Number(match[1]);
}

function parseTimeSortValue(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2})[.:](\d{2})/);
  if (!match) return 0;
  const h = Number(match[1]);
  const m = Number(match[2]);
  // Operational day runs 15.00 -> 00.59, so 00:xx sorts after 23:xx
  const adjustedHour = h < 12 ? h + 24 : h;
  return adjustedHour * 60 + m;
}

export const RiwayatTransaksiScreen: React.FC = () => {
  const { transactions, todayTrxCount, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [cashierFilter, setCashierFilter] = useState('Semua');
  const [methodFilter, setMethodFilter] = useState<'Semua' | PaymentMethod>('Semua');
  const [sortField, setSortField] = useState<SortField>('time');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('amount');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const cashierOptions = useMemo(
    () => Array.from(new Set(['Siti', 'Budi', 'Rina', ...transactions.map((t) => t.cashier)])),
    [transactions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = transactions.filter((t) => {
      const method = t.paymentMethod || 'Tunai';
      const matchesCashier = cashierFilter === 'Semua' || t.cashier === cashierFilter;
      const matchesMethod = methodFilter === 'Semua' || method === methodFilter;
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.cashier.toLowerCase().includes(q) ||
        t.items.some((it) => it.name.toLowerCase().includes(q));
      return matchesCashier && matchesMethod && matchesQuery;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'time') {
        cmp = parseTimeSortValue(a.time) - parseTimeSortValue(b.time);
        if (cmp === 0) cmp = a.id.localeCompare(b.id);
      } else if (sortField === 'total') {
        cmp = a.total - b.total;
      } else {
        const aQty = a.items.reduce((s, it) => s + it.qty, 0);
        const bQty = b.items.reduce((s, it) => s + it.qty, 0);
        cmp = aQty - bQty;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [transactions, search, cashierFilter, methodFilter, sortField, sortDir]);

  const metrics = useMemo(() => {
    let totalRevenue = 0;
    let totalItems = 0;
    let tunaiTotal = 0;
    let tunaiCount = 0;
    let qrisTotal = 0;
    let qrisCount = 0;

    const cashierMap = new Map<string, { name: string; count: number; total: number }>();

    for (const t of filtered) {
      const method = t.paymentMethod || 'Tunai';
      const itemQty = t.items.reduce((acc, it) => acc + it.qty, 0);
      totalRevenue += t.total;
      totalItems += itemQty;

      if (method === 'QRIS') {
        qrisTotal += t.total;
        qrisCount += 1;
      } else {
        tunaiTotal += t.total;
        tunaiCount += 1;
      }

      const prev = cashierMap.get(t.cashier) || { name: t.cashier, count: 0, total: 0 };
      cashierMap.set(t.cashier, {
        name: t.cashier,
        count: prev.count + 1,
        total: prev.total + t.total,
      });
    }

    const count = filtered.length;
    const avgOrder = count > 0 ? Math.round(totalRevenue / count) : 0;
    const tunaiPct = totalRevenue > 0 ? Math.round((tunaiTotal / totalRevenue) * 100) : 0;
    const qrisPct = totalRevenue > 0 ? 100 - tunaiPct : 0;

    const cashiers = Array.from(cashierMap.values()).sort((a, b) => b.total - a.total);

    return {
      count,
      totalRevenue,
      totalItems,
      avgOrder,
      tunaiTotal,
      tunaiCount,
      tunaiPct,
      qrisTotal,
      qrisCount,
      qrisPct,
      cashiers,
    };
  }, [filtered]);

  const hourlyBuckets: TimeBucket[] = useMemo(() => {
    const defs: { key: string; label: string; rangeLabel: string; test: (h: number) => boolean }[] = [
      { key: '15-17', label: '15–17', rangeLabel: '15.00–16.59', test: (h) => h >= 15 && h < 17 },
      { key: '17-19', label: '17–19', rangeLabel: '17.00–18.59', test: (h) => h >= 17 && h < 19 },
      { key: '19-21', label: '19–21', rangeLabel: '19.00–20.59', test: (h) => h >= 19 && h < 21 },
      { key: '21-23', label: '21–23', rangeLabel: '21.00–22.59', test: (h) => h >= 21 && h < 23 },
      { key: '23-00', label: '23–00', rangeLabel: '23.00–00.59', test: (h) => h >= 23 || h < 15 },
    ];

    const buckets: TimeBucket[] = defs.map((d) => ({
      key: d.key,
      label: d.label,
      rangeLabel: d.rangeLabel,
      tunaiTotal: 0,
      qrisTotal: 0,
      tunaiCount: 0,
      qrisCount: 0,
    }));

    for (const t of filtered) {
      const hour = parseHourFromTime(t.time);
      const idx = defs.findIndex((d) => d.test(hour));
      const target = buckets[idx >= 0 ? idx : 4];
      const method = t.paymentMethod || 'Tunai';
      if (method === 'QRIS') {
        target.qrisTotal += t.total;
        target.qrisCount += 1;
      } else {
        target.tunaiTotal += t.total;
        target.tunaiCount += 1;
      }
    }

    return buckets;
  }, [filtered]);

  const maxBucketVal = useMemo(() => {
    const vals = hourlyBuckets.map((b) =>
      chartMetric === 'amount' ? b.tunaiTotal + b.qrisTotal : b.tunaiCount + b.qrisCount
    );
    return Math.max(1, ...vals);
  }, [hourlyBuckets, chartMetric]);

  const hasActiveFilter = search.trim() !== '' || cashierFilter !== 'Semua' || methodFilter !== 'Semua';

  const resetFilters = () => {
    setSearch('');
    setCashierFilter('Semua');
    setMethodFilter('Semua');
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const toggleExpandRow = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportCsv = () => {
    const headers = [
      'No Transaksi',
      'Tanggal',
      'Waktu',
      'Kasir',
      'Metode Pembayaran',
      'Jumlah Item',
      'Rincian Produk',
      'Total Bayar',
      'Uang Diterima',
      'Kembalian',
    ];
    const rows = filtered.map((t) => {
      const method = t.paymentMethod || 'Tunai';
      const qtyTotal = t.items.reduce((acc, it) => acc + it.qty, 0);
      const detailText = t.items.map((it) => `${it.qty}x ${it.name}`).join('; ');
      return [
        t.id,
        t.dateLabel,
        t.time,
        t.cashier,
        method,
        String(qtyTotal),
        `"${detailText.replace(/"/g, '""')}"`,
        String(t.total),
        String(t.cashReceived),
        String(t.change),
      ];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-riwayat-transaksi-indah-juice.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportNotice(`Laporan CSV (${filtered.length} transaksi) berhasil diunduh.`);
  };

  // Donut SVG math (circumference for r=44 is 2 * pi * 44 ≈ 276.46)
  const donutCircumference = 276.46;
  const tunaiArc = metrics.totalRevenue > 0 ? (metrics.tunaiTotal / metrics.totalRevenue) * donutCircumference : 0;
  const qrisArc = metrics.totalRevenue > 0 ? donutCircumference - tunaiArc : 0;

  const maxCashierTotal = Math.max(1, ...metrics.cashiers.map((c) => c.total));

  const headerRight = (
    <div className="flex items-center gap-gutter-xs">
      <button
        type="button"
        onClick={() => window.print()}
        className="min-h-10 px-gutter-sm py-gutter-xs rounded bg-surface border border-outline text-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-surface-container whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-[18px]">print</span>
        <span className="hidden sm:inline">Cetak</span>
      </button>
      <button
        type="button"
        onClick={handleExportCsv}
        disabled={filtered.length === 0}
        className="min-h-10 px-gutter-sm py-gutter-xs rounded bg-secondary text-on-secondary font-label text-label-md inline-flex items-center gap-gutter-xs hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-[18px]">download</span>
        <span>Export CSV</span>
      </button>
    </div>
  );

  return (
    <AppShell
      activeScreen="transactions"
      title="Laporan Riwayat Transaksi"
      subtitle={`Tabel Detail Penjualan & Grafik Analitik · ${todayTrxCount} Transaksi Hari Ini`}
      headerRight={headerRight}
      mainClassName="max-w-6xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      {/* Export feedback toast */}
      {exportNotice && (
        <div
          role="status"
          className="bg-success-container border border-secondary rounded-md px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm no-print"
        >
          <span className="font-label text-label-md text-on-success-container">{exportNotice}</span>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="font-label text-label-sm text-on-success-container hover:underline shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col lg:flex-row lg:items-center gap-gutter-sm no-print">
        <div className="relative flex items-center flex-1 min-w-0">
          <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3 pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor transaksi, kasir, atau nama menu..."
            className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-container-low border border-outline text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Filter Kasir"
            value={cashierFilter}
            onChange={(e) => setCashierFilter(e.target.value)}
            className="min-h-[44px] px-gutter-md rounded bg-surface-container-low border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="Semua">Semua Kasir</option>
            {cashierOptions.map((c) => (
              <option key={c} value={c}>
                Kasir: {c}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Filter Metode Pembayaran"
            className="flex items-center gap-1 p-1 bg-surface-container rounded border border-outline-variant"
          >
            {(['Semua', 'Tunai', 'QRIS'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethodFilter(m)}
                className={`min-h-[34px] px-gutter-md rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  methodFilter === m
                    ? 'bg-surface text-primary-text shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] px-gutter-md rounded border border-outline text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label text-label-md whitespace-nowrap shrink-0"
            >
              Reset Filter
            </button>
          )}
        </div>
      </section>

      {/* Ringkasan KPI (4 Kolom) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Total Nilai Transaksi</span>
          <div>
            <p className="font-headline text-headline-lg text-primary-text tabular-nums">
              {formatRp(metrics.totalRevenue)}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              Rata-rata {formatRp(metrics.avgOrder)} / transaksi
            </p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Jumlah Transaksi</span>
          <div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">{metrics.count}</p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {metrics.totalItems} total porsi terjual
            </p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Pembayaran Tunai</span>
          <div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatRp(metrics.tunaiTotal)}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {metrics.tunaiCount} transaksi · {metrics.tunaiPct}%
            </p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">Pembayaran QRIS</span>
          <div>
            <p className="font-headline text-headline-lg text-secondary-text tabular-nums">
              {formatRp(metrics.qrisTotal)}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {metrics.qrisCount} transaksi · {metrics.qrisPct}%
            </p>
          </div>
        </article>
      </section>

      {/* Grafik Analitik Transaksi */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
        {/* Grafik 1: Distribusi Transaksi per Rentang Jam Operasional */}
        <article className="lg:col-span-2 bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Grafik Transaksi per Jam Operasional</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Perbandingan volume Tunai dan QRIS (15.00–00.00 WIB)
              </p>
            </div>
            <div
              role="group"
              aria-label="Metrik Grafik"
              className="flex items-center gap-1 p-1 bg-surface-container rounded border border-outline-variant self-start sm:self-auto no-print"
            >
              <button
                type="button"
                onClick={() => setChartMetric('amount')}
                className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                  chartMetric === 'amount'
                    ? 'bg-surface text-primary-text shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Nominal (Rp)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('count')}
                className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                  chartMetric === 'count'
                    ? 'bg-surface text-primary-text shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Jumlah Trx
              </button>
            </div>
          </div>

          {/* Stacked Bar Chart Area */}
          <div className="relative pt-gutter-md">
            <div className="grid grid-cols-5 gap-gutter-sm sm:gap-gutter-md items-end h-48 border-b border-outline-variant pb-gutter-xs">
              {hourlyBuckets.map((b) => {
                const tunaiVal = chartMetric === 'amount' ? b.tunaiTotal : b.tunaiCount;
                const qrisVal = chartMetric === 'amount' ? b.qrisTotal : b.qrisCount;
                const totalVal = tunaiVal + qrisVal;
                const totalHeightPct = totalVal > 0 ? Math.max(12, Math.round((totalVal / maxBucketVal) * 100)) : 0;
                const qrisSharePct = totalVal > 0 ? Math.round((qrisVal / totalVal) * 100) : 0;
                const tunaiSharePct = totalVal > 0 ? 100 - qrisSharePct : 0;
                const topLabel =
                  totalVal === 0
                    ? '—'
                    : chartMetric === 'amount'
                    ? totalVal >= 1000
                      ? `${Math.round(totalVal / 1000)}rb`
                      : formatRp(totalVal)
                    : `${totalVal} trx`;

                return (
                  <div
                    key={b.key}
                    title={`${b.rangeLabel} WIB · Tunai: ${formatRp(b.tunaiTotal)} (${b.tunaiCount}x) · QRIS: ${formatRp(
                      b.qrisTotal
                    )} (${b.qrisCount}x)`}
                    className="flex flex-col items-center gap-gutter-xs h-full justify-end"
                  >
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        totalVal > 0 ? 'text-on-surface' : 'text-on-surface-variant'
                      }`}
                    >
                      {topLabel}
                    </span>
                    <div className="w-full max-w-[44px] h-full flex flex-col justify-end">
                      {totalVal > 0 ? (
                        <div
                          className="w-full rounded-t overflow-hidden flex flex-col justify-end transition-all"
                          style={{ height: `${totalHeightPct}%` }}
                        >
                          {qrisVal > 0 && (
                            <div
                              className="w-full bg-secondary"
                              style={{ height: `${qrisSharePct}%` }}
                            />
                          )}
                          {tunaiVal > 0 && (
                            <div
                              className="w-full bg-primary"
                              style={{ height: `${tunaiSharePct}%` }}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-1 rounded bg-surface-container-high" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-5 gap-gutter-sm sm:gap-gutter-md text-center pt-gutter-xs">
              {hourlyBuckets.map((b) => (
                <div key={b.key} className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface tabular-nums">{b.label}</span>
                  <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">WIB</span>
                </div>
              ))}
            </div>
          </div>

          {/* Chart Legend */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
            <div className="flex items-center gap-gutter-md">
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-primary" />
                <span className="font-label text-label-sm text-on-surface">Tunai</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-secondary" />
                <span className="font-label text-label-sm text-on-surface">QRIS</span>
              </div>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {metrics.count} transaksi ditampilkan
            </span>
          </div>
        </article>

        {/* Grafik 2: Proporsi Metode Bayar & Kinerja Kasir */}
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">Komposisi Metode & Kasir</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Porsi omzet sesuai filter aktif</p>
          </div>

          <div className="flex items-center gap-gutter-md">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-full h-full" aria-label="Grafik Donat Metode Pembayaran">
                <circle cx="60" cy="60" r="44" fill="none" stroke="#E2E8F0" strokeWidth="18" />
                {metrics.totalRevenue > 0 && (
                  <>
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#FF8A00"
                      strokeWidth="18"
                      strokeDasharray={`${tunaiArc} ${donutCircumference}`}
                      strokeDashoffset="0"
                      transform="rotate(-90 60 60)"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#34C759"
                      strokeWidth="18"
                      strokeDasharray={`${qrisArc} ${donutCircumference}`}
                      strokeDashoffset={String(-tunaiArc)}
                      transform="rotate(-90 60 60)"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="font-title text-title-md text-on-surface tabular-nums">{metrics.count}</span>
                <span className="font-body text-body-sm text-on-surface-variant">Trx</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-gutter-sm min-w-0">
              <div className="flex items-center justify-between gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs min-w-0">
                  <span className="w-3 h-3 rounded-sm bg-primary shrink-0" />
                  <span className="font-label text-label-md text-on-surface">Tunai</span>
                </div>
                <span className="font-label text-label-md text-on-surface tabular-nums">{metrics.tunaiPct}%</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs min-w-0">
                  <span className="w-3 h-3 rounded-sm bg-secondary shrink-0" />
                  <span className="font-label text-label-md text-on-surface">QRIS</span>
                </div>
                <span className="font-label text-label-md text-on-surface tabular-nums">{metrics.qrisPct}%</span>
              </div>
            </div>
          </div>

          {/* Kinerja per Kasir */}
          <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Kontribusi Kasir</span>
            {metrics.cashiers.length > 0 ? (
              <div className="flex flex-col gap-gutter-xs">
                {metrics.cashiers.map((c) => {
                  const pct = Math.max(8, Math.round((c.total / maxCashierTotal) * 100));
                  return (
                    <div key={c.name} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-body-sm">
                        <span className="font-label text-label-md text-on-surface truncate">
                          {c.name} · {c.count} trx
                        </span>
                        <span className="font-label text-label-md text-on-surface tabular-nums shrink-0">
                          {formatRp(c.total)}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="font-body text-body-sm text-on-surface-variant">Belum ada data kasir.</p>
            )}
          </div>
        </article>
      </section>

      {/* Tabel Detail Riwayat Transaksi */}
      {filtered.length > 0 ? (
        <section className="bg-surface border border-outline-variant rounded-md overflow-hidden">
          <div className="px-gutter-md py-gutter-md border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Tabel Detail Transaksi</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Klik rincian item untuk membuka sub-tabel produk atau pilih Struk untuk melihat bukti bayar
              </p>
            </div>
            <span className="font-label text-label-md text-on-surface-variant tabular-nums shrink-0">
              Menampilkan {filtered.length} dari {transactions.length} transaksi
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    No. Transaksi
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    <button
                      type="button"
                      onClick={() => toggleSort('time')}
                      className="inline-flex items-center gap-1 hover:text-on-surface"
                    >
                      <span>Waktu</span>
                      <span className="material-symbols-outlined text-[16px]">
                        {sortField === 'time' ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'swap_vert'}
                      </span>
                    </button>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    Kasir
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    <button
                      type="button"
                      onClick={() => toggleSort('items')}
                      className="inline-flex items-center gap-1 hover:text-on-surface"
                    >
                      <span>Rincian Pesanan</span>
                      <span className="material-symbols-outlined text-[16px]">
                        {sortField === 'items' ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'swap_vert'}
                      </span>
                    </button>
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    Metode
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort('total')}
                      className="inline-flex items-center gap-1 hover:text-on-surface ml-auto"
                    >
                      <span>Total Bayar</span>
                      <span className="material-symbols-outlined text-[16px]">
                        {sortField === 'total' ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'swap_vert'}
                      </span>
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right"
                  >
                    Pembayaran / Kembali
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right no-print"
                  >
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-outline-variant">
                {filtered.map((t) => {
                  const method = t.paymentMethod || 'Tunai';
                  const itemQty = t.items.reduce((acc, it) => acc + it.qty, 0);
                  const isExpanded = !!expandedIds[t.id];
                  return (
                    <React.Fragment key={t.id}>
                      <tr className="hover:bg-surface-container-low transition-colors align-top">
                        <td className="px-gutter-md py-gutter-sm">
                          <div className="font-mono text-mono-md text-on-surface font-semibold whitespace-nowrap">
                            {t.id}
                          </div>
                          <div className="font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                            {t.dateLabel}
                          </div>
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">
                          {t.time}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface whitespace-nowrap">
                          {t.cashier}
                        </td>
                        <td className="px-gutter-md py-gutter-sm">
                          <div className="font-body text-body-md text-on-surface">
                            {t.items.map((it) => `${it.qty}× ${it.name}`).join(', ')}
                          </div>
                          <div className="flex items-center gap-gutter-sm mt-0.5">
                            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                              {itemQty} porsi
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleExpandRow(t.id)}
                              className="font-label text-label-sm text-primary-text hover:underline inline-flex items-center gap-0.5 no-print"
                            >
                              <span>{isExpanded ? 'Sembunyikan item' : 'Rincian item'}</span>
                              <span className="material-symbols-outlined text-[14px]">
                                {isExpanded ? 'expand_less' : 'expand_more'}
                              </span>
                            </button>
                          </div>
                        </td>
                        <td className="px-gutter-md py-gutter-sm whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 font-label text-label-md ${
                              method === 'QRIS' ? 'text-secondary-text' : 'text-primary-text'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {method === 'QRIS' ? 'qr_code_2' : 'payments'}
                            </span>
                            <span>{method}</span>
                          </span>
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface text-right tabular-nums whitespace-nowrap">
                          {formatRp(t.total)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
                          {method === 'QRIS' ? (
                            <span className="font-body text-body-sm text-secondary-text">Lunas QRIS</span>
                          ) : (
                            <div className="font-body text-body-sm text-on-surface-variant tabular-nums">
                              <div>Bayar {formatRp(t.cashReceived)}</div>
                              <div>Kembali {formatRp(t.change)}</div>
                            </div>
                          )}
                        </td>
                        <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap no-print">
                          <button
                            type="button"
                            onClick={() => setSelectedTrx(t)}
                            className="min-h-[36px] px-gutter-sm py-1 rounded border border-outline bg-surface text-on-surface hover:border-primary hover:text-primary-text font-label text-label-sm inline-flex items-center gap-1 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                            <span>Struk</span>
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-surface-container-low">
                          <td colSpan={8} className="px-gutter-lg py-gutter-sm">
                            <div className="border border-outline-variant rounded bg-surface overflow-hidden">
                              <table className="w-full text-left border-collapse">
                                <thead className="bg-surface-container border-b border-outline-variant">
                                  <tr>
                                    <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant">
                                      Produk
                                    </th>
                                    <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                                      Qty
                                    </th>
                                    <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                                      Harga Satuan
                                    </th>
                                    <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                                      Subtotal
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-outline-variant">
                                  {t.items.map((item) => (
                                    <tr key={`${t.id}-${item.productId}-${item.name}`}>
                                      <td className="px-gutter-md py-gutter-xs font-body text-body-sm text-on-surface">
                                        {item.name}
                                      </td>
                                      <td className="px-gutter-md py-gutter-xs font-body text-body-sm text-on-surface text-right tabular-nums">
                                        {item.qty}
                                      </td>
                                      <td className="px-gutter-md py-gutter-xs font-body text-body-sm text-on-surface-variant text-right tabular-nums">
                                        {formatRp(item.price)}
                                      </td>
                                      <td className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface text-right tabular-nums">
                                        {formatRp(item.price * item.qty)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>

              <tfoot className="bg-surface-container border-t border-outline">
                <tr>
                  <td colSpan={3} className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                    Total Keseluruhan ({metrics.count} transaksi)
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface tabular-nums">
                    {metrics.totalItems} porsi
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant">
                    {metrics.tunaiCount} Tunai · {metrics.qrisCount} QRIS
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-title text-title-md text-primary-text text-right tabular-nums">
                    {formatRp(metrics.totalRevenue)}
                  </td>
                  <td colSpan={2} className="px-gutter-md py-gutter-sm text-right font-body text-body-sm text-on-surface-variant">
                    Status: Lunas
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      ) : (
        <section className="bg-surface border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[28px]">receipt_long</span>
          </span>
          <h2 className="font-title text-title-md text-on-surface">Tidak Ada Transaksi Ditemukan</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Belum ada catatan penjualan yang sesuai dengan filter atau pencarian Anda.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm mt-gutter-xs">
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
              >
                Tampilkan Semua Transaksi
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('pos')}
                className="min-h-[44px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
              >
                Buka Kasir POS
              </button>
            )}
          </div>
        </section>
      )}

      {/* Detail Struk Modal */}
      {selectedTrx && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-page-margin">
          <div className="bg-surface border border-outline-variant rounded-lg p-gutter-lg max-w-lg w-full shadow-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
              <div>
                <h3 className="font-title text-title-lg text-on-surface font-mono">{selectedTrx.id}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {selectedTrx.dateLabel} · {selectedTrx.time} · Kasir {selectedTrx.cashier} ·{' '}
                  {selectedTrx.paymentMethod || 'Tunai'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrx(null)}
                aria-label="Tutup"
                className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high shrink-0 no-print"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="border border-outline-variant rounded overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant">
                      Item
                    </th>
                    <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                      Qty
                    </th>
                    <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                      Harga
                    </th>
                    <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {selectedTrx.items.map((item) => (
                    <tr key={`${selectedTrx.id}-modal-${item.productId}-${item.name}`}>
                      <td className="px-gutter-sm py-gutter-xs font-body text-body-sm text-on-surface">
                        {item.name}
                      </td>
                      <td className="px-gutter-sm py-gutter-xs font-body text-body-sm text-on-surface text-right tabular-nums">
                        {item.qty}
                      </td>
                      <td className="px-gutter-sm py-gutter-xs font-body text-body-sm text-on-surface-variant text-right tabular-nums">
                        {formatRp(item.price)}
                      </td>
                      <td className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface text-right tabular-nums">
                        {formatRp(item.price * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">Metode Pembayaran</span>
                <span className="font-label text-label-lg text-on-surface">
                  {selectedTrx.paymentMethod || 'Tunai'} (Lunas)
                </span>
              </div>
              {selectedTrx.paymentMethod !== 'QRIS' && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-on-surface-variant">Uang Diterima</span>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      {formatRp(selectedTrx.cashReceived)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-on-surface-variant">Kembalian</span>
                    <span className="font-body text-body-md text-secondary-text tabular-nums">
                      {formatRp(selectedTrx.change)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                <span className="font-title text-title-md text-on-surface">Total Bayar</span>
                <span className="font-headline text-headline-md text-primary-text tabular-nums">
                  {formatRp(selectedTrx.total)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-h-[44px] rounded border border-outline bg-surface text-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Cetak</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTrx(null)}
                className="flex-1 min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
