'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import PlnLogo from '@/components/PlnLogo';
import { supabase } from '@/lib/supabase';
import { useInstansiConfig } from '@/lib/use-instansi-config';

export default function LoginPage() {
  const router = useRouter();
  const instansi = useInstansiConfig();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const performLogin = (role: 'admin' | 'user', emailCustom?: string, nameCustom?: string) => {
    if (role === 'admin') {
      localStorage.setItem('sipersedia_user', JSON.stringify({
        id: 'admin-001',
        name: nameCustom || 'Admin Gudang PLN',
        email: emailCustom || 'admin@pln.co.id',
        role: 'admin',
        bidang: 'Keuangan, SDM & Umum',
      }));
    } else {
      localStorage.setItem('sipersedia_user', JSON.stringify({
        id: 'usr-000',
        name: nameCustom || 'Pegawai PLN',
        email: emailCustom || 'pegawai@pln.co.id',
        role: 'user',
        bidang: '',
      }));
    }
    router.push('/dashboard');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const input = usernameOrEmail.trim().toLowerCase();
    const pass = password.trim();

    // Normalisasi email akun PLN
    const authEmail = input.includes('@')
      ? input
      : input === 'admin' || input === 'gudang'
      ? 'admin@pln.co.id'
      : input === 'pegawai' || input === 'user'
      ? 'pegawai@pln.co.id'
      : `${input}@pln.co.id`;

    // Cek apakah akun memiliki password kustom yang pernah diubah/direset
    let customPassword: string | null = null;
    try {
      const storedPass = localStorage.getItem('sipersedia_passwords');
      if (storedPass) {
        const passMap = JSON.parse(storedPass);
        if (passMap[input]) customPassword = passMap[input];
        else if (passMap[authEmail]) customPassword = passMap[authEmail];
      }
    } catch {}

    // 1. Coba Autentikasi Langsung ke Supabase Auth
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: pass,
      });

      if (authData?.user && !authError) {
        const uRole = authData.user.user_metadata?.role || (authEmail === 'admin@pln.co.id' ? 'admin' : 'user');
        const uName = authData.user.user_metadata?.name || (uRole === 'admin' ? 'Admin Gudang PLN' : 'Pegawai PLN');
        performLogin(uRole, authData.user.email, uName);
        return;
      }

      if (authError && authError.message.toLowerCase().includes('invalid login credentials')) {
        if (!customPassword || customPassword !== pass) {
          // Izinkan fallback default apabila belum ada user terdaftar di Supabase Auth
          const isDefaultCred =
            (authEmail === 'admin@pln.co.id' || authEmail === 'pegawai@pln.co.id') &&
            pass === 'pln123';
          if (!isDefaultCred) {
            setError('Email/Username atau password tidak valid. Silakan periksa kembali.');
            setIsLoading(false);
            return;
          }
        }
      }
    } catch (sbErr) {
      console.warn('[Supabase Auth check]:', sbErr);
    }

    // 2. Kredensial Default PLN Fallback:
    const isPegawai =
      authEmail === 'pegawai@pln.co.id' ||
      input === 'pegawai' ||
      input === 'user';

    const isAdmin =
      authEmail === 'admin@pln.co.id' ||
      input === 'admin' ||
      input === 'gudang';

    if (isPegawai) {
      const isPassValid = customPassword ? pass === customPassword : pass === 'pln123';
      if (isPassValid) {
        performLogin('user', authEmail, 'Pegawai PLN');
        return;
      }
    }

    if (isAdmin) {
      const isPassValid = customPassword ? pass === customPassword : pass === 'pln123';
      if (isPassValid) {
        performLogin('admin', authEmail, 'Admin Gudang PLN');
        return;
      }
    }

    // 3. Cek di daftar user manajemen akun
    try {
      const storedUsers = localStorage.getItem('sipersedia_users_list');
      if (storedUsers) {
        const userList = JSON.parse(storedUsers);
        const matched = userList.find((u: any) =>
          (u.email?.toLowerCase() === input || u.nip === input || u.name?.toLowerCase() === input) &&
          (u.password ? u.password === pass : (customPassword ? pass === customPassword : (pass === 'pln123' || pass === 'user123' || pass === 'admin123')))
        );
        if (matched) {
          if (matched.is_active === false) {
            setError('Akun ini sedang dinonaktifkan. Hubungi Administrator Gudang.');
            setIsLoading(false);
            return;
          }
          localStorage.setItem('sipersedia_user', JSON.stringify(matched));
          router.push('/dashboard');
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }

    setError('Email/Username atau password tidak valid. Silakan periksa kembali.');
    setIsLoading(false);
  };

  return (
    <div className="login-bg min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-pln-teal/25 blur-[100px] pointer-events-none animate-pulse-soft" />
      <div
        className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-pln-yellow/20 blur-[110px] pointer-events-none animate-pulse-soft"
        style={{ animationDelay: '1.5s' }}
      />
      <div
        className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-pln-blue/30 blur-[110px] pointer-events-none animate-pulse-soft"
        style={{ animationDelay: '3s' }}
      />

      <div className="relative z-10 w-full max-w-md animate-fade-in my-8">
        {/* Logo & Header Instansi */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-white shadow-2xl shadow-black/25 mb-4 ring-4 ring-pln-yellow/40 transition-transform hover:scale-105 duration-300">
            <PlnLogo size={68} />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white/95 text-xs font-medium mb-2">
            <Zap className="w-3.5 h-3.5 text-pln-yellow" />
            <span>{instansi.nama_instansi}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {instansi.nama_aplikasi}
          </h1>
          <p className="text-white/85 text-sm font-medium mt-0.5">
            {instansi.tagline}
          </p>
          <p className="text-pln-yellow text-xs font-semibold tracking-wider mt-1 uppercase">
            {instansi.nama_unit}
          </p>
        </div>

        {/* Card Login */}
        <div className="glass-card rounded-2xl shadow-2xl border border-white/40 overflow-hidden relative backdrop-blur-xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-pln-blue via-pln-teal to-pln-yellow" />

          <div className="p-6 sm:p-8">
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold text-dark-800">Masuk ke Sistem</h2>
              <p className="text-dark-400 text-xs mt-1">
                Silakan masuk menggunakan kredensial akun PLN Anda
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-fade-in font-medium">
                <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-ping" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="usernameOrEmail" className="input-label text-xs font-semibold text-dark-700">
                  Email / Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                  <input
                    id="usernameOrEmail"
                    type="text"
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    className="input pl-10 pr-4 py-2.5 text-sm rounded-xl border-dark-200 focus:border-pln-blue focus:ring-pln-blue/20"
                    placeholder="admin@pln.co.id / pegawai@pln.co.id"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="input-label text-xs font-semibold text-dark-700 mb-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pl-10 pr-10 py-2.5 text-sm rounded-xl border-dark-200 focus:border-pln-blue focus:ring-pln-blue/20"
                    placeholder="Masukkan kata sandi"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-pln-blue via-pln-blue-600 to-pln-teal hover:from-pln-blue-700 hover:to-pln-teal-600 shadow-lg shadow-sky-600/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Memverifikasi Kredensial...</span>
                  </div>
                ) : (
                  <>
                    <span>Masuk ke Sistem</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-white/60 text-xs mt-6 space-y-1">
          <p className="flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-pln-yellow" />
            <span>Sistem Informasi Persediaan Barang &amp; Material PT PLN (Persero)</span>
          </p>
        </div>
      </div>
    </div>
  );
}
