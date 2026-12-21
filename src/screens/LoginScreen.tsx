import React, { useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../store/AppContext';

export const LoginScreen: React.FC = () => {
  const { login } = useApp();
  const [username, setUsername] = useState('owner.indah');
  const [password, setPassword] = useState('indah2026');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const fillRole = (role: 'owner' | 'kasir') => {
    setErrorMsg(null);
    setSessionExpired(false);
    if (role === 'owner') {
      setUsername('owner.indah');
      setPassword('indah2026');
    } else {
      setUsername('kasir.indah1');
      setPassword('kasir2026');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionExpired(false);
    const res = login(username, password);
    if (!res.ok) {
      setErrorMsg(res.error || 'Username atau password tidak sesuai. Periksa kembali akun Anda.');
    }
  };

  const triggerErrorState = () => {
    setSessionExpired(false);
    setErrorMsg('Username atau password tidak sesuai. Periksa kembali akun Anda.');
  };

  const triggerSessionExpired = () => {
    setErrorMsg(null);
    setSessionExpired(true);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-page-margin py-gutter-xl bg-background text-on-background">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        {/* Brand Identity */}
        <header className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-20 h-20 rounded-xl bg-surface border border-outline-variant shadow-sm p-gutter-xs flex items-center justify-center overflow-hidden">
            <BrandLogo className="w-full h-full object-cover rounded-lg" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface">INDAH JUICE</h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Kelola Penjualan dan Operasional dengan Mudah
            </p>
          </div>
        </header>

        {/* Session Expired Banner */}
        {sessionExpired && (
          <div role="alert" className="bg-accent-container border border-accent rounded-md p-gutter-md flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-on-accent-container shrink-0 mt-0.5">schedule</span>
            <div className="flex-1">
              <p className="font-label text-label-md text-on-accent-container">Sesi Anda Telah Berakhir</p>
              <p className="font-body text-body-sm text-on-accent-container">
                Demi keamanan kasir, silakan masuk kembali untuk melanjutkan.
              </p>
            </div>
          </div>
        )}

        {/* Login Card */}
        <section className="bg-surface border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">Masuk ke Sistem</h2>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container">
              Internal UMKM
            </span>
          </div>

          {/* Login Error Alert */}
          {errorMsg && (
            <div role="alert" className="bg-danger-container border border-danger rounded p-gutter-sm flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-on-danger-container shrink-0">error</span>
              <div className="flex-1">
                <p className="font-label text-label-md text-on-danger-container">Login Gagal</p>
                <p className="font-body text-body-sm text-on-danger-container">{errorMsg}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {/* Username */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Username</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">
                  person
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </label>

            {/* Password */}
            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="font-label text-label-sm text-primary-text hover:underline"
                >
                  Lupa Password?
                </button>
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  className="w-full min-h-[44px] pl-10 pr-11 py-gutter-sm rounded bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Tampilkan password"
                  className="absolute right-2 w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {/* Quick Demo Role Selector */}
            <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Pilih Akun Demo Cepat:</span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => fillRole('owner')}
                  className="min-h-10 px-gutter-sm py-gutter-xs rounded bg-surface border border-outline text-on-surface hover:border-primary flex items-center justify-center gap-gutter-xs transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-primary-text">shield_person</span>
                  <span className="font-label text-label-md">Owner</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillRole('kasir')}
                  className="min-h-10 px-gutter-sm py-gutter-xs rounded bg-surface border border-outline text-on-surface hover:border-primary flex items-center justify-center gap-gutter-xs transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary-text">point_of_sale</span>
                  <span className="font-label text-label-md">Karyawan</span>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary shadow-sm hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-transform duration-100"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
              <span className="font-label text-label-lg">Masuk</span>
            </button>
          </form>

          {/* Edge Case Preview Controls */}
          <div className="pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-xs">
            <span className="font-body text-body-sm text-on-surface-variant">Simulasi State:</span>
            <div className="flex flex-wrap gap-gutter-xs">
              <button
                type="button"
                onClick={triggerErrorState}
                className="px-gutter-sm py-gutter-xs rounded bg-danger-container text-on-danger-container font-label text-label-sm hover:opacity-90"
              >
                Login Gagal
              </button>
              <button
                type="button"
                onClick={triggerSessionExpired}
                className="px-gutter-sm py-gutter-xs rounded bg-accent-container text-on-accent-container font-label text-label-sm hover:opacity-90"
              >
                Session Expired
              </button>
            </div>
          </div>
        </section>

        {/* Footer Info */}
        <footer className="text-center flex flex-col gap-gutter-xs">
          <p className="font-body text-body-sm text-on-surface-variant">
            Jl. Sunan Giri No. 66, Kebomas • Jam Buka 15.00–00.00 WIB
          </p>
        </footer>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-page-margin">
          <div className="bg-surface border border-outline-variant rounded-lg p-gutter-lg max-w-sm w-full shadow-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-lg text-on-surface">Lupa Password?</h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Tutup"
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Untuk keamanan sistem internal UMKM Indah Juice, silakan hubungi Pemilik Usaha (Owner) untuk mereset password akun karyawan Anda.
            </p>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="w-full min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
