import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../store/AppContext';
import { UserAccount, UserRole } from '../types';

export const ManajemenPenggunaScreen: React.FC = () => {
  const { users, addOrUpdateUser, toggleUserActive } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState<UserRole>('Karyawan');

  const ownerCount = users.filter((u) => u.role === 'Owner' && u.active).length;
  const staffCount = users.filter((u) => u.role === 'Karyawan' && u.active).length;

  const openAddModal = () => {
    setEditingUser(null);
    setNameInput('');
    setRoleInput('Karyawan');
    setModalOpen(true);
  };

  const openEditModal = (u: UserAccount) => {
    setEditingUser(u);
    setNameInput(u.name);
    setRoleInput(u.role);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    addOrUpdateUser({
      id: editingUser?.id,
      name: nameInput.trim(),
      role: roleInput,
    });
    setModalOpen(false);
  };

  const headerRight = (
    <button
      type="button"
      onClick={openAddModal}
      className="min-h-[40px] px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-gutter-xs shadow-sm hover:opacity-90"
    >
      <span className="material-symbols-outlined text-[18px]">person_add</span>
      <span>Tambah User</span>
    </button>
  );

  return (
    <AppShell
      activeScreen="users"
      title="Manajemen Pengguna"
      subtitle={`${ownerCount} Owner & ${staffCount} Karyawan Aktif`}
      headerRight={headerRight}
      mainClassName="max-w-4xl pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md"
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        {users.map((u) => {
          const roleBadge =
            u.role === 'Owner'
              ? 'bg-primary-container text-on-primary-container'
              : 'bg-secondary-container text-on-secondary-container';
          const statusBadge = u.active
            ? 'bg-success-container text-on-success-container'
            : 'bg-danger-container text-on-danger-container';

          return (
            <article
              key={u.id}
              className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h3 className="font-title text-title-md text-on-surface">{u.name}</h3>
                  <p className="font-mono text-mono-md text-on-surface-variant">@{u.username}</p>
                </div>
                <span className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full ${roleBadge}`}>
                  {u.role}
                </span>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                <span className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full ${statusBadge}`}>
                  {u.active ? 'Aktif' : 'Nonaktif'}
                </span>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => openEditModal(u)}
                    className="px-gutter-sm py-gutter-xs rounded bg-surface-container text-on-surface font-label text-label-sm hover:bg-surface-container-high"
                  >
                    Edit
                  </button>
                  {u.role !== 'Owner' && (
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u.id)}
                      className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm ${
                        u.active
                          ? 'bg-danger-container text-on-danger-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {u.active ? 'Disable' : 'Aktifkan'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-page-margin">
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-outline-variant rounded-lg p-gutter-lg max-w-sm w-full shadow-lg flex flex-col gap-gutter-md"
          >
            <h3 className="font-title text-title-lg text-on-surface">
              {editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna'}
            </h3>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Nama Lengkap</span>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Contoh: Dewi Lestari"
                className="min-h-[44px] px-gutter-md rounded bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Role Hak Akses</span>
              <select
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value as UserRole)}
                className="min-h-[44px] px-gutter-md rounded bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                <option value="Karyawan">Karyawan (Kasir/Staff)</option>
                <option value="Owner">Owner (Pemilik Usaha)</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] rounded bg-surface border border-outline text-on-surface font-label text-label-md"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded bg-primary text-on-primary font-label text-label-md"
              >
                Simpan User
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
};
