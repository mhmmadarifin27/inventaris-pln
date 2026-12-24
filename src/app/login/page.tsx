'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SignInPage } from '@/components/ui/sign-in';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setInfoMessage('');

    const input = usernameOrEmail.trim().toLowerCase();
    const pass = password.trim();

    if (!input || !pass) {
      setError('Email/Username dan kata sandi wajib diisi.');
      setIsLoading(false);
      return;
    }

    // Normalisasi shorthand username ke email akun PLN terdaftar di Supabase Auth
    const authEmail = input.includes('@')
      ? input
      : input === 'admin' || input === 'gudang'
      ? 'admin@pln.co.id'
      : input === 'pegawai' || input === 'user'
      ? 'pegawai@pln.co.id'
      : `${input}@pln.co.id`;

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: pass,
      });

      if (authError || !authData?.user) {
        setError('Email/Username atau kata sandi tidak valid. Silakan periksa kembali.');
        setIsLoading(false);
        return;
      }

      const authUser = authData.user;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profile && profile.is_active === false) {
        await supabase.auth.signOut();
        setError('Akun ini sedang dinonaktifkan. Hubungi Administrator Gudang.');
        setIsLoading(false);
        return;
      }

      const role: 'admin' | 'user' =
        profile?.role === 'admin' || authUser.user_metadata?.role === 'admin'
          ? 'admin'
          : 'user';

      const sessionUser = {
        id: authUser.id,
        name:
          profile?.name ||
          authUser.user_metadata?.name ||
          (role === 'admin' ? 'Admin Gudang PLN' : 'Pegawai PLN'),
        email: profile?.email || authUser.email || authEmail,
        role,
        bidang: profile?.bidang || authUser.user_metadata?.bidang || '',
        nip: authUser.user_metadata?.nip || '',
        avatar_url: profile?.avatar_url || null,
        is_active: true,
      };

      localStorage.setItem('sipersedia_user', JSON.stringify(sessionUser));
      if (!rememberMe) {
        sessionStorage.setItem('sipersedia_session_only', '1');
      } else {
        sessionStorage.removeItem('sipersedia_session_only');
      }

      router.push('/dashboard');
    } catch (err) {
      console.error('[Login Supabase Auth]:', err);
      setError('Gagal terhubung ke server autentikasi. Periksa koneksi internet Anda.');
      setIsLoading(false);
    }
  };

  const handleResetPassword = () => {
    setError('');
    setInfoMessage(
      'Pengaturan ulang kata sandi dikelola oleh Administrator Gudang melalui menu Manajemen User.'
    );
  };

  return (
    <SignInPage
      title={
        <span>
          Selamat <span className="text-pln-blue">Datang</span>
        </span>
      }
      description="Masuk untuk mengelola persediaan material, permintaan barang, dan laporan gudang PLN Indonesia Power Keramasan."
      logoSrc="/images/pln/logo-pln-ip.png"
      logoAlt="PLN Indonesia Power"
      heroImageSrc="/images/pln/keramasan-3.png"
      emailValue={usernameOrEmail}
      passwordValue={password}
      onEmailChange={setUsernameOrEmail}
      onPasswordChange={setPassword}
      rememberMe={rememberMe}
      onRememberMeChange={setRememberMe}
      isLoading={isLoading}
      error={error}
      infoMessage={infoMessage}
      onSignIn={handleLogin}
      onResetPassword={handleResetPassword}
    />
  );
}
