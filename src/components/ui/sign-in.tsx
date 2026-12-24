'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';

// --- TYPE DEFINITIONS ---

export interface Testimonial {
  avatarSrc?: string;
  avatarBadge?: React.ReactNode;
  name: string;
  handle: string;
  text: string;
}

export interface SignInPageProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  logoSrc?: string;
  logoAlt?: string;
  heroImageSrc?: string;
  testimonials?: Testimonial[];
  emailValue?: string;
  passwordValue?: string;
  onEmailChange?: (value: string) => void;
  onPasswordChange?: (value: string) => void;
  rememberMe?: boolean;
  onRememberMeChange?: (checked: boolean) => void;
  isLoading?: boolean;
  error?: string;
  infoMessage?: string;
  onSignIn?: (event: React.FormEvent<HTMLFormElement>) => void;
  onResetPassword?: () => void;
}

// --- SUB-COMPONENTS ---

const GlassInputWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50/70 transition-all duration-200 focus-within:border-[#0066B3] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0066B3]/10">
    {children}
  </div>
);

// --- MAIN COMPONENT ---

export const SignInPage: React.FC<SignInPageProps> = ({
  title = <span className="font-extrabold text-slate-900 tracking-tight">SIGUDA</span>,
  description = 'Sistem Informasi Gudang · PLN Indonesia Power UBP Keramasan',
  logoSrc = '/images/pln/logo-pln-ip.png',
  logoAlt = 'Logo PLN Indonesia Power',
  heroImageSrc = '/images/pln/keramasan-3.png',
  emailValue,
  passwordValue,
  onEmailChange,
  onPasswordChange,
  rememberMe = true,
  onRememberMeChange,
  isLoading = false,
  error = '',
  infoMessage = '',
  onSignIn,
  onResetPassword,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row w-full relative overflow-hidden bg-white text-slate-900">
      {/* Clean White x Blue x Yellow geometric background accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Soft clean blue wash top-left */}
        <div
          className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full opacity-[0.07]"
          style={{ backgroundColor: '#0066B3' }}
        />
        {/* Clean crisp PLN yellow accent bottom-left */}
        <div
          className="absolute -bottom-36 left-[12%] w-[360px] h-[360px] rounded-full opacity-[0.14]"
          style={{ backgroundColor: '#FFD100' }}
        />
        {/* Minimalist diagonal blue & yellow corporate corner strips (top-left) */}
        <div className="hidden sm:block absolute top-0 left-0 w-2 h-28 bg-[#0066B3]" />
        <div className="hidden sm:block absolute top-28 left-0 w-2 h-10 bg-[#FFD100]" />
      </div>

      {/* Left column: clean white card */}
      <section className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-[420px] rounded-2xl bg-white border border-slate-200/90 shadow-[0_12px_40px_-12px_rgba(0,43,91,0.10)] p-7 sm:p-9">
          <div className="flex flex-col gap-5">
            {/* Official PLN Indonesia Power Logo */}
            {logoSrc && (
              <div className="animate-element animate-delay-100">
                <img
                  src={logoSrc}
                  alt={logoAlt}
                  className="h-9 sm:h-10 w-auto object-contain"
                />
              </div>
            )}

            <div className="pt-1">
              <div className="animate-element animate-delay-100 flex items-center gap-2.5">
                <span className="inline-block w-1.5 h-8 rounded-full bg-[#FFD100]" />
                <h1 className="text-3xl font-extrabold leading-none tracking-tight text-[#00529B]">
                  {title}
                </h1>
              </div>
              <p className="animate-element animate-delay-200 text-slate-500 text-sm mt-2.5 leading-relaxed">
                {description}
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 font-medium animate-fade-in">
                <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-[#00529B] text-xs flex items-start gap-2.5 font-medium animate-fade-in">
                <ShieldCheck className="w-4 h-4 text-[#0066B3] flex-shrink-0 mt-0.5" />
                <span>{infoMessage}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={onSignIn}>
              <div className="animate-element animate-delay-300">
                <label
                  htmlFor="usernameOrEmail"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Email / Username
                </label>
                <GlassInputWrapper>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="usernameOrEmail"
                      name="email"
                      type="text"
                      autoComplete="username"
                      value={emailValue}
                      onChange={(e) => onEmailChange?.(e.target.value)}
                      className="w-full bg-transparent text-sm text-slate-800 py-3 pl-10 pr-4 rounded-xl focus:outline-none"
                      required
                    />
                  </div>
                </GlassInputWrapper>
              </div>

              <div className="animate-element animate-delay-400">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Kata Sandi
                </label>
                <GlassInputWrapper>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={passwordValue}
                      onChange={(e) => onPasswordChange?.(e.target.value)}
                      className="w-full bg-transparent text-sm text-slate-800 py-3 pl-10 pr-11 rounded-xl focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-[#0066B3] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 pointer-events-none" />
                      ) : (
                        <Eye className="w-4 h-4 pointer-events-none" />
                      )}
                    </button>
                  </div>
                </GlassInputWrapper>
              </div>

              <div className="animate-element animate-delay-500 flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => onRememberMeChange?.(e.target.checked)}
                    className="custom-checkbox"
                  />
                  <span className="text-slate-600 font-medium">Tetap masuk</span>
                </label>
                {onResetPassword && (
                  <button
                    type="button"
                    onClick={onResetPassword}
                    className="text-[#0066B3] hover:text-[#004A84] font-semibold hover:underline transition-colors cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="animate-element animate-delay-600 w-full rounded-xl bg-[#0066B3] hover:bg-[#00529B] py-3.5 px-5 font-bold text-sm text-white shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Right column: clean full-bleed PLN Keramasan hero photo */}
      {heroImageSrc && (
        <section className="hidden md:block flex-1 relative p-4 min-h-[100dvh] z-10">
          <div className="animate-slide-right animate-delay-300 absolute inset-4 rounded-2xl overflow-hidden shadow-lg border border-slate-200">
            <img
              src={heroImageSrc}
              alt="PLN Indonesia Power UBP Keramasan"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </section>
      )}
    </div>
  );
};

export default SignInPage;
