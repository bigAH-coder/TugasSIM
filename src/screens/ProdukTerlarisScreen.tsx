import React from 'react';
import { AppShell } from '../components/AppShell';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCategory } from '../types';

const TOP_PRODUCTS: {
  rank: string;
  name: string;
  cat: ProductCategory;
  sold: number;
  pct: string;
  width: string;
  barColor: string;
  primary: boolean;
}[] = [
  { rank: '#1', name: 'Jus Alpukat', cat: 'Jus Buah', sold: 64, pct: '25%', width: 'w-[90%]', barColor: 'bg-primary', primary: true },
  { rank: '#2', name: 'Cilok', cat: 'Makanan', sold: 52, pct: '20%', width: 'w-[74%]', barColor: 'bg-secondary', primary: false },
  { rank: '#3', name: 'Es Teh', cat: 'Minuman', sold: 45, pct: '18%', width: 'w-[64%]', barColor: 'bg-accent', primary: false },
  { rank: '#4', name: 'Jasuke', cat: 'Makanan', sold: 36, pct: '14%', width: 'w-[52%]', barColor: 'bg-primary', primary: false },
  { rank: '#5', name: 'Nutrisari Jeruk', cat: 'Minuman', sold: 28, pct: '11%', width: 'w-[40%]', barColor: 'bg-secondary', primary: false },
];

export const ProdukTerlarisScreen: React.FC = () => {
  return (
    <AppShell
      activeScreen="top-products"
      title="Statistik Produk Terlaris"
      subtitle="Peringkat Menu Favorit Pelanggan"
      mainClassName="max-w-5xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      {/* Charts Grid: Bar Chart + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        {/* Horizontal Bar Chart */}
        <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">Bar Chart Penjualan Top 5</h2>
          <div className="flex flex-col gap-gutter-sm">
            {TOP_PRODUCTS.map((item) => (
              <div key={item.rank} className="flex flex-col gap-gutter-xs">
                <div className="flex justify-between text-label-md font-label">
                  <span className="text-on-surface">{item.name}</span>
                  <span className={`${item.primary ? 'text-primary-text' : 'text-on-surface-variant'} tabular-nums`}>
                    {item.sold} porsi ({item.pct})
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                  <div className={`h-full ${item.barColor} rounded-full ${item.width}`} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pie / Donut Chart */}
        <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">Pie Chart Kontribusi Kategori</h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-gutter-lg py-gutter-sm">
            <svg viewBox="0 0 120 120" className="w-36 h-36 shrink-0" aria-label="Pie Chart Kategori">
              <circle cx="60" cy="60" r="46" fill="none" stroke="#E2E8F0" strokeWidth="20" />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#FF8A00"
                strokeWidth="20"
                strokeDasharray="144 289"
                strokeDashoffset="0"
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#34C759"
                strokeWidth="20"
                strokeDasharray="87 289"
                strokeDashoffset="-144"
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#FFD54F"
                strokeWidth="20"
                strokeDasharray="58 289"
                strokeDashoffset="-231"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="flex flex-col gap-gutter-sm w-full max-w-[200px]">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs">
                  <span className="w-3 h-3 rounded-full bg-primary" />
                  <span className="font-body text-body-md text-on-surface">Jus Buah</span>
                </div>
                <span className="font-label text-label-md text-on-surface tabular-nums">50%</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs">
                  <span className="w-3 h-3 rounded-full bg-secondary" />
                  <span className="font-body text-body-md text-on-surface">Minuman</span>
                </div>
                <span className="font-label text-label-md text-on-surface tabular-nums">30%</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs">
                  <span className="w-3 h-3 rounded-full bg-accent" />
                  <span className="font-body text-body-md text-on-surface">Makanan</span>
                </div>
                <span className="font-label text-label-md text-on-surface tabular-nums">20%</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Ranking Produk Table */}
      <section className="bg-surface border border-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="p-gutter-md border-b border-outline-variant">
          <h2 className="font-title text-title-lg text-on-surface">Peringkat Lengkap Produk</h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                Peringkat
              </th>
              <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                Nama Produk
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
                Persentase
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {TOP_PRODUCTS.map((item) => (
              <tr key={item.rank}>
                <td
                  className={`px-gutter-md py-gutter-sm font-label text-label-lg ${
                    item.primary ? 'text-primary-text' : 'text-on-surface'
                  }`}
                >
                  {item.rank}
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">
                  <div className="flex items-center gap-gutter-sm">
                    <ProductVisual name={item.name} cat={item.cat} size="thumb" />
                    <span>{item.name}</span>
                  </div>
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface text-right tabular-nums">
                  {item.sold}
                </td>
                <td
                  className={`px-gutter-md py-gutter-sm font-label text-label-md text-right tabular-nums ${
                    item.primary ? 'text-secondary-text' : 'text-on-surface-variant'
                  }`}
                >
                  {item.pct}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
};
