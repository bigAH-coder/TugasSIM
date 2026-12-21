import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../store/AppContext';

export const ProfilPengaturanScreen: React.FC = () => {
  const { users, updatePassword, logout } = useApp();
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const staffCount = users.filter((u) => u.role === 'Karyawan' && u.active).length;
  const ownerCount = users.filter((u) => u.role === 'Owner' && u.active).length;

  const handleSavePwd = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMsg(null);
    setErrorMsg(null);
    const res = updatePassword(currentPwd, newPwd);
    if (!res.ok) {
      setErrorMsg(res.error || 'Gagal memperbarui password.');
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setToastMsg('Password berhasil diperbarui.');
  };

  return (
    <AppShell
      activeScreen="settings"
      title="Profil & Pengaturan"
      subtitle="Informasi UMKM & Keamanan Akun"
      mainClassName="max-w-3xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      {/* Data UMKM */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <BrandLogo className="w-14 h-14 rounded-lg object-cover border border-outline-variant" />
          <div>
            <h2 className="font-title text-title-lg text-on-surface">UMKM Indah Juice</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Kelola Penjualan dan Operasional dengan Mudah
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">Alamat Usaha</p>
            <p className="font-body text-body-md text-on-surface">Jl. Sunan Giri No. 66, Kebomas</p>
          </div>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">Jam Operasional</p>
            <p className="font-body text-body-md text-on-surface">15.00 – 00.00 WIB (Setiap Hari)</p>
          </div>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">Metode Pembayaran</p>
            <p className="font-body text-body-md text-on-surface">Tunai & QRIS (Internal POS)</p>
          </div>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">Jumlah Karyawan</p>
            <p className="font-body text-body-md text-on-surface">
              {staffCount} Karyawan + {ownerCount} Pemilik Usaha
            </p>
          </div>
        </div>
      </section>

      {/* Ganti Password */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg text-on-surface">Ganti Password</h2>
        {toastMsg && (
          <div role="status" className="bg-success-container text-on-success-container rounded p-gutter-sm font-label text-label-md">
            {toastMsg}
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="bg-danger-container text-on-danger-container rounded p-gutter-sm font-label text-label-md">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSavePwd} className="flex flex-col gap-gutter-sm">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Password Saat Ini</span>
            <input
              type="password"
              required
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="••••••••"
              className="min-h-[44px] px-gutter-md rounded bg-surface border border-outline text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Password Baru</span>
            <input
              type="password"
              required
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="min-h-[44px] px-gutter-md rounded bg-surface border border-outline text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="mt-gutter-xs min-h-[44px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-lg self-start hover:opacity-90"
          >
            Simpan Password
          </button>
        </form>
      </section>

      {/* Logout */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-title text-title-md text-on-surface">Keluar dari Aplikasi</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Pastikan transaksi terakhir sudah tersimpan sebelum logout.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="min-h-[44px] px-gutter-md rounded bg-danger text-on-danger font-label text-label-lg inline-flex items-center gap-gutter-xs shrink-0 hover:opacity-90"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Logout</span>
        </button>
      </section>
    </AppShell>
  );
};
