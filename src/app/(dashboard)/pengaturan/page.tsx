'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Shield, Building, User, Lock, Camera, CheckCircle2, Save, X,
  KeyRound, Users, Copy, Check, Edit2, Plus, Trash2, AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  TIM_PEMOHON_LIST,
  DEFAULT_INSTANSI_CONFIG,
  getStoredTimList,
  saveStoredTimList,
  getStoredInstansiConfig,
  saveStoredInstansiConfig,
  formatNamaPJ,
  type TimPemohon,
  type InstansiConfig,
} from '@/types';
import { pushMasterItems, deleteMasterItem, pushInstansiConfig } from '@/lib/master-sync';
import { supabase } from '@/lib/supabase';

interface UserProfile {
  id: string;
  name: string;
  nip?: string;
  email: string;
  role: 'admin' | 'user';
  bidang: string;
  avatar_url?: string | null;
}

function PengaturanContent() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'profil' | 'tim' | 'instansi'>('profil');
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 'admin-001',
    name: 'Admin Gudang PLN',
    nip: '19920510 201801 1 002',
    email: 'admin@pln.co.id',
    role: 'admin',
    bidang: 'Keuangan, SDM & Umum',
    avatar_url: null,
  });

  const [formData, setFormData] = useState({
    name: '',
    nip: '',
    email: '',
    bidang: '',
  });

  // Konfigurasi Identitas Unit PLN & Pejabat Penandatangan
  const [instansiForm, setInstansiForm] = useState<InstansiConfig>(DEFAULT_INSTANSI_CONFIG);

  // State Daftar Bidang / Tim & PJ
  const [timList, setTimList] = useState<TimPemohon[]>(TIM_PEMOHON_LIST);
  const [showTimModal, setShowTimModal] = useState(false);
  const [editingTim, setEditingTim] = useState<TimPemohon | null>(null);
  const [deleteTimTarget, setDeleteTimTarget] = useState<TimPemohon | null>(null);
  const [timFormData, setTimFormData] = useState({
    nama_tim: '',
    penanggung_jawab: '',
    nip_pj: '',
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [copiedNip, setCopiedNip] = useState<string | null>(null);

  const notify = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4500);
  };

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'instansi' || tabParam === 'profil') {
      setActiveTab(tabParam);
    } else if (tabParam === 'tim' && userProfile.role === 'admin') {
      setActiveTab('tim');
    }
  }, [searchParams, userProfile.role]);

  useEffect(() => {
    const loadStoredUser = () => {
      const stored = localStorage.getItem('sipersedia_user');
      if (stored) {
        try {
          const u = JSON.parse(stored);
          const resolved: UserProfile = {
            id: u.id || (u.role === 'admin' ? 'admin-001' : 'usr-000'),
            name: u.name || (u.role === 'admin' ? 'Admin Gudang PLN' : 'Pegawai PLN'),
            nip: u.nip || (u.role === 'admin' ? '19920510 201801 1 002' : '19950512 202001 1 001'),
            email: u.email || (u.role === 'admin' ? 'admin@pln.co.id' : 'pegawai@pln.co.id'),
            role: u.role || 'admin',
            bidang: u.bidang || (u.role === 'admin' ? 'Keuangan, SDM & Umum' : ''),
            avatar_url: u.avatar_url || null,
          };
          setUserProfile(resolved);
          setFormData({
            name: resolved.name,
            nip: resolved.nip || '',
            email: resolved.email,
            bidang: resolved.bidang,
          });
        } catch (e) {
          console.error(e);
        }
      }
    };

    const loadInstansi = () => setInstansiForm(getStoredInstansiConfig());
    const loadTim = () => setTimList(getStoredTimList());

    loadStoredUser();
    loadInstansi();
    loadTim();

    window.addEventListener('profileUpdated', loadStoredUser);
    window.addEventListener('timListUpdated', loadTim);
    window.addEventListener('instansiConfigUpdated', loadInstansi);
    window.addEventListener('storage', loadTim);

    return () => {
      window.removeEventListener('profileUpdated', loadStoredUser);
      window.removeEventListener('timListUpdated', loadTim);
      window.removeEventListener('instansiConfigUpdated', loadInstansi);
      window.removeEventListener('storage', loadTim);
    };
  }, []);

  const handleOpenAddTim = () => {
    setEditingTim(null);
    setTimFormData({ nama_tim: '', penanggung_jawab: '', nip_pj: '' });
    setShowTimModal(true);
  };

  const handleOpenEditTim = (tim: TimPemohon) => {
    setEditingTim(tim);
    setTimFormData({
      nama_tim: tim.nama_tim,
      penanggung_jawab: formatNamaPJ(tim.penanggung_jawab),
      nip_pj: tim.nip_pj || '',
    });
    setShowTimModal(true);
  };

  const handleSaveTim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!timFormData.nama_tim.trim() || !timFormData.penanggung_jawab.trim()) {
      notify('error', 'Nama Bidang dan Nama Penanggung Jawab wajib diisi!');
      return;
    }

    let updated: TimPemohon[];
    if (editingTim) {
      if (editingTim.nama_tim !== timFormData.nama_tim.trim()) {
        await deleteMasterItem('tim', { nama: editingTim.nama_tim });
      }
      updated = timList.map(t =>
        t.id === editingTim.id
          ? {
              ...t,
              nama_tim: timFormData.nama_tim.trim(),
              penanggung_jawab: formatNamaPJ(timFormData.penanggung_jawab.trim()),
              nip_pj: timFormData.nip_pj.trim(),
            }
          : t
      );
    } else {
      const slug = timFormData.nama_tim
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const newId = slug ? `${slug}-${Date.now().toString().slice(-4)}` : `bidang-${Date.now()}`;
      updated = [
        ...timList,
        {
          id: newId,
          nama_tim: timFormData.nama_tim.trim(),
          penanggung_jawab: formatNamaPJ(timFormData.penanggung_jawab.trim()),
          nip_pj: timFormData.nip_pj.trim(),
        },
      ];
    }

    setTimList(updated);
    saveStoredTimList(updated);
    await pushMasterItems('tim', updated);
    setShowTimModal(false);
    setEditingTim(null);
    notify('success', `Bidang "${timFormData.nama_tim.trim()}" berhasil disimpan dan disinkronkan!`);
  };

  const handleConfirmDeleteTim = async () => {
    if (!deleteTimTarget) return;
    const updated = timList.filter(t => t.id !== deleteTimTarget.id);
    setTimList(updated);
    saveStoredTimList(updated);
    await deleteMasterItem('tim', { nama: deleteTimTarget.nama_tim });
    const deletedName = deleteTimTarget.nama_tim;
    setDeleteTimTarget(null);
    notify('success', `Bidang "${deletedName}" berhasil dihapus.`);
  };

  const handleSaveInstansiAndPejabat = async (e: React.FormEvent, message: string) => {
    e.preventDefault();
    const saved = saveStoredInstansiConfig(instansiForm);
    setInstansiForm(saved);
    await pushInstansiConfig(saved);
    notify('success', message);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      notify('error', 'Nama lengkap tidak boleh kosong!');
      return;
    }

    const updated: UserProfile = {
      ...userProfile,
      name: formData.name.trim(),
      nip: formData.nip.trim(),
      email: formData.email.trim(),
      bidang: formData.bidang.trim(),
      avatar_url: userProfile.avatar_url || null,
    };

    setUserProfile(updated);
    localStorage.setItem('sipersedia_user', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('profileUpdated', { detail: updated }));
    window.dispatchEvent(new Event('storage'));
    notify('success', 'Profil akun berhasil diperbarui! Perubahan langsung tersimpan.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify('error', 'Ukuran foto maksimal 3MB!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const updated: UserProfile = { ...userProfile, avatar_url: result };
      setUserProfile(updated);
      localStorage.setItem('sipersedia_user', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('profileUpdated', { detail: updated }));
      window.dispatchEvent(new Event('storage'));
      notify('success', 'Foto profil berhasil diunggah dan disimpan!');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    const updated: UserProfile = { ...userProfile, avatar_url: null };
    setUserProfile(updated);
    localStorage.setItem('sipersedia_user', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('profileUpdated', { detail: updated }));
    window.dispatchEvent(new Event('storage'));
    notify('success', 'Foto profil berhasil dihapus, menggunakan avatar inisial.');
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.oldPassword) {
      notify('error', 'Password lama wajib diisi!');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      notify('error', 'Password baru minimal 6 karakter!');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      notify('error', 'Konfirmasi password baru tidak cocok!');
      return;
    }

    try {
      // Verifikasi password lama ke Supabase Auth terlebih dahulu
      const currentEmail = userProfile.email?.trim().toLowerCase();
      if (!currentEmail) {
        notify('error', 'Email akun tidak ditemukan. Silakan login ulang.');
        return;
      }

      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: currentEmail,
        password: passwordForm.oldPassword,
      });

      if (verifyErr) {
        notify('error', 'Password saat ini tidak sesuai!');
        return;
      }

      const { error: sbErr } = await supabase.auth.updateUser({
        password: passwordForm.newPassword,
      });

      if (sbErr) {
        notify('error', sbErr.message || 'Gagal memperbarui password di Supabase Auth.');
        return;
      }

      setShowPasswordModal(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      notify('success', 'Password akun berhasil diperbarui di Supabase Auth!');
    } catch (err: any) {
      notify('error', err?.message || 'Gagal mengubah password!');
    }
  };

  const handleCopyNip = (nip: string, id: string) => {
    navigator.clipboard.writeText(nip.replace(/\s+/g, ''));
    setCopiedNip(id);
    setTimeout(() => setCopiedNip(null), 2500);
  };

  const initials = userProfile.name
    ? userProfile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'PL';

  return (
    <div className="page-enter space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-dark-800">Pengaturan &amp; Profil</h1>
          <span
            className={cn(
              'text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider',
              userProfile.role === 'admin'
                ? 'bg-pln-blue-50 text-pln-blue border border-pln-blue/20'
                : 'bg-pln-green-50 text-pln-green border border-pln-green/20'
            )}
          >
            {userProfile.role === 'admin' ? 'Administrator Gudang' : 'Pegawai PLN'}
          </span>
        </div>
        <p className="text-sm text-dark-400 mt-1">
          Kelola profil pengguna, daftar Bidang &amp; Penanggung Jawab, pejabat penandatangan, serta identitas unit {instansiForm.nama_instansi}
        </p>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div
          className={cn(
            'flex items-center justify-between p-4 rounded-2xl text-sm shadow-sm animate-fade-in border',
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          )}
        >
          <div className="flex items-center gap-3">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <X className="w-5 h-5 text-red-600 flex-shrink-0" />
            )}
            <p className="font-semibold">{notification.message}</p>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="p-1 rounded-lg hover:bg-black/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex border-b border-dark-100 gap-2 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('profil')}
          className={cn(
            'pb-3 px-4 text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all',
            activeTab === 'profil'
              ? 'border-pln-blue text-pln-blue'
              : 'border-transparent text-dark-400 hover:text-dark-700'
          )}
        >
          <User className="w-4 h-4" />
          <span>Profil Akun</span>
        </button>

        {userProfile.role === 'admin' && (
          <button
            onClick={() => setActiveTab('tim')}
            className={cn(
              'pb-3 px-4 text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all',
              activeTab === 'tim'
                ? 'border-pln-blue text-pln-blue'
                : 'border-transparent text-dark-400 hover:text-dark-700'
          )}
          >
            <Users className="w-4 h-4" />
            <span>Bidang &amp; Pejabat Penandatangan</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('instansi')}
          className={cn(
            'pb-3 px-4 text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all',
            activeTab === 'instansi'
              ? 'border-pln-blue text-pln-blue'
              : 'border-transparent text-dark-400 hover:text-dark-700'
          )}
        >
          <Building className="w-4 h-4" />
          <span>Data Unit PLN &amp; Kop Surat</span>
        </button>
      </div>

      {/* Tab Content: Profil Akun */}
      {activeTab === 'profil' && (
        <div className="card p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-dark-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-dark-800 flex items-center gap-2">
                <User className="w-5 h-5 text-pln-blue" />
                Informasi Pengguna
              </h3>
              <p className="text-xs text-dark-400 mt-0.5">
                Data identitas yang terdaftar pada sistem {instansiForm.nama_aplikasi}
              </p>
            </div>
            <span className="badge text-xs font-semibold px-3 py-1 bg-dark-50 text-dark-600">
              ID: {userProfile.id}
            </span>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="flex flex-col items-center gap-3 w-full sm:w-auto">
                <div className="relative group">
                  <div
                    className={cn(
                      'w-24 h-24 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-md overflow-hidden ring-4 ring-white',
                      userProfile.role === 'admin'
                        ? 'bg-gradient-to-br from-pln-blue via-pln-blue-600 to-pln-teal'
                        : 'bg-gradient-to-br from-pln-blue via-pln-teal to-pln-green'
                    )}
                  >
                    {userProfile.avatar_url ? (
                      <img src={userProfile.avatar_url} alt="Foto Profil" className="w-full h-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-pln-blue text-white flex items-center justify-center shadow-md hover:bg-pln-blue-600 transition-colors"
                    title="Upload / Ganti Foto Profil"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-bold text-dark-700">{userProfile.name}</p>
                  <p className="text-[11px] text-dark-400">
                    {userProfile.role === 'admin' ? 'Administrator' : 'Pegawai PLN'}
                  </p>
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] text-pln-blue hover:underline font-semibold"
                    >
                      {userProfile.avatar_url ? 'Ganti Foto' : 'Unggah Foto'}
                    </button>
                    {userProfile.avatar_url && (
                      <>
                        <span className="text-dark-300">·</span>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="text-[11px] text-red-500 hover:underline font-semibold"
                        >
                          Hapus Foto
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className="input text-sm"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Nama Pegawai / Admin"
                      required
                    />
                  </div>
                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      NIP / NIPPEG
                    </label>
                    <input
                      type="text"
                      className="input text-sm font-mono"
                      value={formData.nip}
                      onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                      placeholder="Nomor Induk Pegawai PLN"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      Email Kedinasan
                    </label>
                    <input
                      type="email"
                      className="input text-sm"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="nama@pln.co.id"
                    />
                  </div>
                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      Bidang / Unit Kerja
                    </label>
                    <input
                      type="text"
                      className="input text-sm"
                      value={formData.bidang}
                      onChange={(e) => setFormData({ ...formData, bidang: e.target.value })}
                      placeholder="Operasi & Pemeliharaan Jaringan"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-dark-100">
                  <button type="submit" className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-1.5 shadow-sm">
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Profil</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(true)}
                    className="btn-secondary text-xs py-2.5 px-4 inline-flex items-center gap-1.5"
                  >
                    <Lock className="w-4 h-4 text-dark-500" />
                    <span>Ganti Password</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Tab Content: Bidang & Pejabat Penandatangan */}
      {activeTab === 'tim' && userProfile.role === 'admin' && (
        <div className="space-y-6">
          {/* Pejabat Penandatangan Dokumen (Bisa Diedit) */}
          <form
            onSubmit={(e) => handleSaveInstansiAndPejabat(e, 'Data Pejabat Penandatangan berhasil diperbarui untuk semua cetak dokumen!')}
            className="card p-6 border-l-4 border-l-pln-blue space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-dark-800 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-pln-blue" />
                  Pejabat Pengelola Persediaan &amp; Penandatangan Resmi
                </h3>
                <p className="text-xs text-dark-400 mt-0.5">
                  Otomatis dipakai pada kolom tanda tangan cetak Berita Acara, Bukti Penerimaan, dan SPB
                </p>
              </div>
              <button type="submit" className="btn-primary text-xs py-2 px-4 self-start">
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Pejabat</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pejabat Mengetahui */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-pln-blue-50/50 to-white border border-pln-blue/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-pln-blue uppercase tracking-wider px-2 py-0.5 bg-pln-blue-100/70 rounded-md">
                    Pejabat Mengetahui (Kolom Kiri Laporan)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyNip(instansiForm.pejabat_kpb.nip, 'kpb')}
                    className="text-pln-blue hover:text-pln-blue-700 text-[11px] font-semibold flex items-center gap-1"
                  >
                    {copiedNip === 'kpb' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedNip === 'kpb' ? 'Tersalin' : 'Salin NIP'}</span>
                  </button>
                </div>
                <input
                  className="input text-xs font-semibold"
                  placeholder="Nama Pejabat (mis. Manager Unit)"
                  value={instansiForm.pejabat_kpb.nama}
                  onChange={(e) => setInstansiForm({ ...instansiForm, pejabat_kpb: { ...instansiForm.pejabat_kpb, nama: e.target.value } })}
                />
                <input
                  className="input text-xs"
                  placeholder="Jabatan"
                  value={instansiForm.pejabat_kpb.jabatan}
                  onChange={(e) => setInstansiForm({ ...instansiForm, pejabat_kpb: { ...instansiForm.pejabat_kpb, jabatan: e.target.value } })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className="input text-xs"
                    placeholder="Peran"
                    value={instansiForm.pejabat_kpb.peran}
                    onChange={(e) => setInstansiForm({ ...instansiForm, pejabat_kpb: { ...instansiForm.pejabat_kpb, peran: e.target.value } })}
                  />
                  <input
                    className="input text-xs font-mono"
                    placeholder="NIP"
                    value={instansiForm.pejabat_kpb.nip}
                    onChange={(e) => setInstansiForm({ ...instansiForm, pejabat_kpb: { ...instansiForm.pejabat_kpb, nip: e.target.value } })}
                  />
                </div>
              </div>

              {/* Pengelola Persediaan */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-sky-50/50 to-white border border-pln-teal/25 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-pln-teal-700 uppercase tracking-wider px-2 py-0.5 bg-pln-teal-100/70 rounded-md">
                    Admin Gudang / Petugas Persediaan
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyNip(instansiForm.pengelola_persediaan.nip, 'pengelola')}
                    className="text-pln-teal-700 hover:text-pln-teal-800 text-[11px] font-semibold flex items-center gap-1"
                  >
                    {copiedNip === 'pengelola' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedNip === 'pengelola' ? 'Tersalin' : 'Salin NIP'}</span>
                  </button>
                </div>
                <input
                  className="input text-xs font-semibold"
                  placeholder="Nama Petugas Gudang"
                  value={instansiForm.pengelola_persediaan.nama}
                  onChange={(e) => setInstansiForm({ ...instansiForm, pengelola_persediaan: { ...instansiForm.pengelola_persediaan, nama: e.target.value } })}
                />
                <input
                  className="input text-xs"
                  placeholder="Jabatan"
                  value={instansiForm.pengelola_persediaan.jabatan}
                  onChange={(e) => setInstansiForm({ ...instansiForm, pengelola_persediaan: { ...instansiForm.pengelola_persediaan, jabatan: e.target.value } })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className="input text-xs"
                    placeholder="Peran"
                    value={instansiForm.pengelola_persediaan.peran}
                    onChange={(e) => setInstansiForm({ ...instansiForm, pengelola_persediaan: { ...instansiForm.pengelola_persediaan, peran: e.target.value } })}
                  />
                  <input
                    className="input text-xs font-mono"
                    placeholder="NIP"
                    value={instansiForm.pengelola_persediaan.nip}
                    onChange={(e) => setInstansiForm({ ...instansiForm, pengelola_persediaan: { ...instansiForm.pengelola_persediaan, nip: e.target.value } })}
                  />
                </div>
              </div>
            </div>
          </form>

          {/* Daftar Bidang / Bagian Pemohon */}
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-dark-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-dark-800 flex items-center gap-2">
                  <Users className="w-5 h-5 text-pln-blue" />
                  Daftar Bidang / Bagian &amp; Penanggung Jawab (PJ)
                </h3>
                <p className="text-xs text-dark-400 mt-0.5">
                  Digunakan pada formulir permohonan SPB, rincian laporan per bidang, dan penandatangan dokumen
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-pln-blue-50 text-pln-blue font-bold text-xs px-3 py-1">
                  {timList.length} Bidang Terdaftar
                </span>
                <button type="button" onClick={handleOpenAddTim} className="btn-primary text-xs py-1.5 px-3">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Bidang</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {timList.map((tim, index) => (
                <div
                  key={tim.id}
                  className="p-4 rounded-xl border border-dark-100 bg-white hover:border-pln-blue/40 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-bold text-pln-blue bg-pln-blue-50 px-2 py-0.5 rounded-md">
                        Bidang #{index + 1}
                      </span>
                      <span className="text-[11px] text-dark-400 font-mono">ID: {tim.id}</span>
                    </div>
                    <h4 className="font-bold text-dark-800 text-sm">{tim.nama_tim}</h4>
                    <div className="mt-2 space-y-0.5">
                      <p className="text-[11px] text-dark-400">Penanggung Jawab (PJ):</p>
                      <p className="text-xs font-bold text-dark-700">{formatNamaPJ(tim.penanggung_jawab)}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-dark-50 flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-dark-500">
                      NIP: {tim.nip_pj || '-'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditTim(tim)}
                        className="text-pln-blue hover:text-pln-blue-700 text-[11px] font-semibold flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-pln-blue-50 border border-pln-blue/20"
                        title="Edit Bidang & Penanggung Jawab"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      {tim.nip_pj && (
                        <button
                          type="button"
                          onClick={() => handleCopyNip(tim.nip_pj, tim.id)}
                          className="text-dark-500 hover:text-dark-700 text-[11px] font-semibold flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-dark-50"
                        >
                          {copiedNip === tim.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedNip === tim.id ? 'Tersalin' : 'Salin NIP'}</span>
                        </button>
                      )}
                      {timList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setDeleteTimTarget(tim)}
                          className="p-1.5 rounded-lg text-dark-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Hapus Bidang"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Tambah / Edit Bidang */}
          {showTimModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-in-up overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-dark-100 bg-gradient-to-r from-pln-blue-50/50 to-white">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-pln-blue-100/60 text-pln-blue flex items-center justify-center">
                      <Edit2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-dark-800 text-sm">
                        {editingTim ? 'Edit Bidang & Penanggung Jawab' : 'Tambah Bidang Baru'}
                      </h3>
                      <p className="text-[11px] text-dark-400">
                        {editingTim ? `ID: ${editingTim.id}` : 'Tambahkan divisi/bagian unit PLN'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTimModal(false)}
                    className="p-1.5 rounded-lg text-dark-400 hover:bg-dark-100 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveTim} className="p-5 space-y-4">
                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      Nama Bidang / Bagian <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={timFormData.nama_tim}
                      onChange={(e) => setTimFormData({ ...timFormData, nama_tim: e.target.value })}
                      className="input text-xs font-medium"
                      placeholder="Contoh: Operasi & Pemeliharaan Jaringan"
                    />
                  </div>

                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      Nama Penanggung Jawab (PJ) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={timFormData.penanggung_jawab}
                      onChange={(e) => setTimFormData({ ...timFormData, penanggung_jawab: e.target.value })}
                      className="input text-xs font-medium"
                      placeholder="Contoh: Budi Santoso, S.T."
                    />
                  </div>

                  <div>
                    <label className="input-label text-xs font-semibold text-dark-700">
                      NIP Penanggung Jawab (PJ)
                    </label>
                    <input
                      type="text"
                      value={timFormData.nip_pj}
                      onChange={(e) => setTimFormData({ ...timFormData, nip_pj: e.target.value })}
                      className="input text-xs font-mono"
                      placeholder="Contoh: 19900318 201501 1 004"
                    />
                  </div>

                  <div className="pt-3 border-t border-dark-100 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowTimModal(false)}
                      className="btn-secondary text-xs py-2 px-4"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="btn-primary text-xs py-2 px-5 inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal Hapus Bidang */}
          {deleteTimTarget && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-5 space-y-4 animate-slide-in-up">
                <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-red-500 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <h3 className="text-base font-bold text-dark-800">Hapus Bidang?</h3>
                  <p className="text-xs text-dark-500 mt-1">
                    Hapus bidang <strong>&quot;{deleteTimTarget.nama_tim}&quot;</strong> dari daftar unit pemohon?
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button type="button" onClick={() => setDeleteTimTarget(null)} className="btn-secondary text-xs flex-1">
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteTim}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 flex-1"
                  >
                    Ya, Hapus
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Data Unit PLN & Kop Surat (Bisa Diedit Admin) */}
      {activeTab === 'instansi' && (
        <form
          onSubmit={(e) => handleSaveInstansiAndPejabat(e, 'Identitas Unit PLN & Kop Surat berhasil disimpan!')}
          className="card p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-dark-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-dark-800 flex items-center gap-2">
                <Building className="w-5 h-5 text-pln-blue" />
                Informasi Unit Kerja PT PLN (Persero)
              </h3>
              <p className="text-xs text-dark-400 mt-0.5">
                Data identitas yang tampil pada aplikasi, Kop Surat resmi, dan tanggal tanda tangan cetak dokumen
              </p>
            </div>
            {userProfile.role === 'admin' && (
              <button type="submit" className="btn-primary text-xs py-2 px-4 self-start">
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Data Unit</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label text-xs font-semibold text-dark-700">Nama Aplikasi</label>
              <input
                className="input text-sm font-bold"
                value={instansiForm.nama_aplikasi}
                onChange={(e) => setInstansiForm({ ...instansiForm, nama_aplikasi: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
            <div>
              <label className="input-label text-xs font-semibold text-dark-700">Nama Instansi / Perusahaan</label>
              <input
                className="input text-sm font-semibold"
                value={instansiForm.nama_instansi}
                onChange={(e) => setInstansiForm({ ...instansiForm, nama_instansi: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="input-label text-xs font-semibold text-dark-700">Nama Unit (UP3 / ULP / Gudang)</label>
              <input
                className="input text-sm"
                value={instansiForm.nama_unit}
                onChange={(e) => setInstansiForm({ ...instansiForm, nama_unit: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
            <div>
              <label className="input-label text-xs font-semibold text-dark-700">Kode Unit</label>
              <input
                className="input text-sm font-mono"
                value={instansiForm.kode_unit}
                onChange={(e) => setInstansiForm({ ...instansiForm, kode_unit: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="input-label text-xs font-semibold text-dark-700">Kota (Untuk Tanggal Tanda Tangan)</label>
              <input
                className="input text-sm"
                value={instansiForm.kota}
                onChange={(e) => setInstansiForm({ ...instansiForm, kota: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="input-label text-xs font-semibold text-dark-700">Alamat Kantor</label>
              <input
                className="input text-sm"
                value={instansiForm.alamat}
                onChange={(e) => setInstansiForm({ ...instansiForm, alamat: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label text-xs font-semibold text-dark-700">Website Resmi</label>
              <input
                className="input text-sm"
                value={instansiForm.website}
                onChange={(e) => setInstansiForm({ ...instansiForm, website: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
            <div>
              <label className="input-label text-xs font-semibold text-dark-700">Email Kedinasan</label>
              <input
                className="input text-sm"
                value={instansiForm.email}
                onChange={(e) => setInstansiForm({ ...instansiForm, email: e.target.value })}
                readOnly={userProfile.role !== 'admin'}
              />
            </div>
          </div>
        </form>
      )}

      {/* Modal Ganti Password */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-in-up overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-dark-100 bg-gradient-to-r from-dark-50 to-white">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-pln-blue" />
                <h2 className="text-base font-bold text-dark-800">Ganti Password Akun</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="p-1.5 rounded-lg text-dark-400 hover:bg-dark-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePassword} className="p-5 space-y-4">
              <div>
                <label className="input-label text-xs font-semibold text-dark-700">
                  Password Saat Ini <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={passwordForm.oldPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                  className="input text-sm"
                  placeholder="Masukkan password akun saat ini"
                  required
                />
              </div>

              <div>
                <label className="input-label text-xs font-semibold text-dark-700">
                  Password Baru <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="input text-sm"
                  placeholder="Minimal 6 karakter"
                  required
                />
              </div>

              <div>
                <label className="input-label text-xs font-semibold text-dark-700">
                  Konfirmasi Password Baru <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="input text-sm"
                  placeholder="Ketik ulang password baru"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-dark-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="btn-secondary text-xs"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary text-xs inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Perbarui Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PengaturanPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-dark-500">Memuat pengaturan...</div>}>
      <PengaturanContent />
    </Suspense>
  );
}
