/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DaftarProdukScreen } from './screens/DaftarProdukScreen';
import { FormProdukScreen } from './screens/FormProdukScreen';
import { LaporanPenjualanScreen } from './screens/LaporanPenjualanScreen';
import { LoginScreen } from './screens/LoginScreen';
import { ManajemenPenggunaScreen } from './screens/ManajemenPenggunaScreen';
import { ManajemenStokScreen } from './screens/ManajemenStokScreen';
import { OwnerDashboardScreen } from './screens/OwnerDashboardScreen';
import { PembayaranTunaiScreen } from './screens/PembayaranTunaiScreen';
import { PosKasirScreen } from './screens/PosKasirScreen';
import { ProdukTerlarisScreen } from './screens/ProdukTerlarisScreen';
import { ProfilPengaturanScreen } from './screens/ProfilPengaturanScreen';
import { RiwayatTransaksiScreen } from './screens/RiwayatTransaksiScreen';
import { TransaksiBerhasilScreen } from './screens/TransaksiBerhasilScreen';
import { AppProvider, useApp } from './store/AppContext';

const ScreenRouter: React.FC = () => {
  const { screen, editingProductId } = useApp();

  switch (screen) {
    case 'login':
      return <LoginScreen />;
    case 'dashboard':
      return <OwnerDashboardScreen />;
    case 'pos':
      return <PosKasirScreen />;
    case 'payment':
      return <PembayaranTunaiScreen />;
    case 'success':
      return <TransaksiBerhasilScreen />;
    case 'products':
      return <DaftarProdukScreen />;
    case 'product-form':
      return <FormProdukScreen key={editingProductId ?? 'new'} />;
    case 'transactions':
      return <RiwayatTransaksiScreen />;
    case 'stock':
      return <ManajemenStokScreen />;
    case 'reports':
      return <LaporanPenjualanScreen />;
    case 'top-products':
      return <ProdukTerlarisScreen />;
    case 'users':
      return <ManajemenPenggunaScreen />;
    case 'settings':
      return <ProfilPengaturanScreen />;
    default:
      return <LoginScreen />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <ScreenRouter />
    </AppProvider>
  );
}
