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
  <div className="rounded-2xl border border-slate-200/90 bg-slate-100/70 backdrop-blur-sm transition-all duration-200 focus-within:border-pln-blue focus-within:bg-sky-50/60 focus-within:ring-4 focus-within:ring-pln-blue/10">
    {children}
  </div>
);

const TestimonialCard = ({ testimonial, delay }: { testimonial: Testimonial; delay: string }) => (
  <div
    className={`animate-testimonial ${delay} flex items-start gap-3 rounded-3xl bg-slate-900/55 backdrop-blur-xl border border-white/15 p-4 w-64 shadow-2xl shadow-black/30`}
  >
    {testimonial.avatarSrc ? (
      <img
        src={testimonial.avatarSrc}
        className="h-10 w-10 object-cover rounded-2xl flex-shrink-0 ring-1 ring-white/20"
        alt={testimonial.name}
      />
    ) : (
      <div className="h-10 w-10 rounded-2xl flex-shrink-0 bg-gradient-to-br from-pln-blue via-pln-teal to-pln-yellow/90 flex items-center justify-center text-white shadow-md">
        {testimonial.avatarBadge}
      </div>
    )}
    <div className="text-xs leading-snug min-w-0">
      <p className="font-bold text-white truncate">{testimonial.name}</p>
      <p className="text-sky-200/80 text-[11px] truncate">{testimonial.handle}</p>
      <p className="mt-1.5 text-white/85 leading-relaxed">{testimonial.text}</p>
    </div>
  </div>
);

// --- MAIN COMPONENT ---

export const SignInPage: React.FC<SignInPageProps> = ({
  title = <span className="font-light text-slate-900 tracking-tighter">Selamat Datang</span>,
  description = 'Masuk menggunakan akun Anda untuk melanjutkan',
  logoSrc = '/images/pln/logo-pln-ip.png',
  logoAlt = 'Logo PLN Indonesia Power',
  heroImageSrc = '/images/pln/keramasan-3.png',
  testimonials = [],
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
    <div className="min-h-[100dvh] flex flex-col md:flex-row w-full bg-[#f8fafc] text-slate-900 overflow-x-hidden">
      {/* Left column: sign-in form */}
      <section className="flex-1 flex items-center justify-center p-6 sm:p-10 relative">
        <div className="h-1 w-full bg-gradient-to-r from-pln-blue via-pln-teal to-pln-yellow absolute top-0 left-0 md:hidden" />

        <div className="w-full max-w-md">
          <div className="flex flex-col gap-5">
            {/* Official PLN Indonesia Power Logo */}
            {logoSrc && (
              <div className="animate-element animate-delay-100">
                <img
                  src={logoSrc}
                  alt={logoAlt}
                  className="h-10 sm:h-11 w-auto object-contain"
                />
              </div>
            )}

            <div>
              <h1 className="animate-element animate-delay-100 text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="animate-element animate-delay-200 text-slate-500 text-sm mt-2 leading-relaxed">
                {description}
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 font-medium animate-fade-in">
                <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-ping" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-pln-blue-800 text-xs flex items-start gap-2.5 font-medium animate-fade-in">
                <ShieldCheck className="w-4 h-4 text-pln-blue flex-shrink-0 mt-0.5" />
                <span>{infoMessage}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={onSignIn}>
              <div className="animate-element animate-delay-300">
                <label
                  htmlFor="usernameOrEmail"
                  className="block text-xs font-semibold text-slate-600 mb-1.5 ml-1"
                >
                  Email / Username
                </label>
                <GlassInputWrapper>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                    <input
                      id="usernameOrEmail"
                      name="email"
                      type="text"
                      autoComplete="username"
                      value={emailValue}
                      onChange={(e) => onEmailChange?.(e.target.value)}
                      placeholder="admin@pln.co.id atau pegawai@pln.co.id"
                      className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 py-3.5 pl-11 pr-4 rounded-2xl focus:outline-none"
                      required
                    />
                  </div>
                </GlassInputWrapper>
              </div>

              <div className="animate-element animate-delay-400">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-600 mb-1.5 ml-1"
                >
                  Kata Sandi
                </label>
                <GlassInputWrapper>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={passwordValue}
                      onChange={(e) => onPasswordChange?.(e.target.value)}
                      placeholder="Masukkan kata sandi akun Anda"
                      className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 py-3.5 pl-11 pr-12 rounded-2xl focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-pln-blue transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5 pointer-events-none" />
                      ) : (
                        <Eye className="w-5 h-5 pointer-events-none" />
                      )}
                    </button>
                  </div>
                </GlassInputWrapper>
              </div>

              <div className="animate-element animate-delay-500 flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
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
                    className="text-pln-blue hover:text-pln-blue-700 font-semibold hover:underline transition-colors cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="animate-element animate-delay-600 w-full rounded-2xl bg-gradient-to-r from-pln-blue via-pln-blue-600 to-pln-teal py-3.5 px-5 font-bold text-sm text-white hover:from-pln-blue-700 hover:to-pln-teal-600 shadow-lg shadow-pln-blue/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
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
      </section>

      {/* Right column: clean full-bleed PLN Keramasan hero photo */}
      {heroImageSrc && (
        <section className="hidden md:block flex-1 relative p-4 min-h-[100dvh]">
          <div className="animate-slide-right animate-delay-300 absolute inset-4 rounded-3xl overflow-hidden shadow-2xl shadow-slate-900/15 border border-slate-200/70">
            <img
              src={heroImageSrc}
              alt="PLN Indonesia Power UBP Keramasan"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {testimonials.length > 0 && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 px-8 w-full justify-center z-10">
              <TestimonialCard testimonial={testimonials[0]} delay="animate-delay-1000" />
              {testimonials[1] && (
                <div className="hidden xl:flex">
                  <TestimonialCard testimonial={testimonials[1]} delay="animate-delay-1200" />
                </div>
              )}
              {testimonials[2] && (
                <div className="hidden 2xl:flex">
                  <TestimonialCard testimonial={testimonials[2]} delay="animate-delay-1400" />
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default SignInPage;
