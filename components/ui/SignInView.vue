<script setup lang="ts">
import { Eye, EyeOff, Lock, User, ArrowRight, ShieldCheck } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    logoSrc?: string;
    heroImageSrc?: string;
    email: string;
    password: string;
    rememberMe?: boolean;
    loading?: boolean;
    error?: string;
    infoMessage?: string;
  }>(),
  {
    title: 'SIGUDA',
    description: 'Sistem Informasi Gudang · PLN Indonesia Power UBP Keramasan',
    logoSrc: '/images/pln/logo-pln-ip.png',
    heroImageSrc: '/images/pln/keramasan-3.png',
    rememberMe: true,
    loading: false,
    error: '',
    infoMessage: '',
  }
);

const emit = defineEmits<{
  'update:email': [val: string];
  'update:password': [val: string];
  'update:rememberMe': [val: boolean];
  submit: [];
  resetPassword: [];
}>();

const showPassword = ref(false);
</script>

<template>
  <div class="min-h-[100dvh] flex flex-col md:flex-row w-full relative overflow-hidden bg-white text-slate-900">
    <!-- Clean Putih x Biru x Kuning geometric accents -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-pln-blue/[0.07]" />
      <div class="absolute -bottom-36 left-[12%] w-[360px] h-[360px] rounded-full bg-pln-yellow/[0.15]" />
      <div class="hidden sm:block absolute top-0 left-0 w-2 h-28 bg-pln-blue" />
      <div class="hidden sm:block absolute top-28 left-0 w-2 h-10 bg-pln-yellow" />
    </div>

    <!-- Mobile Hero Photo Banner (tampil di HP) -->
    <div class="md:hidden relative w-full h-48 sm:h-56 flex-shrink-0 overflow-hidden bg-pln-blue-dark z-10">
      <img
        :src="props.heroImageSrc"
        alt="PLN Indonesia Power UBP Keramasan"
        class="w-full h-full object-cover object-center"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-pln-blue-dark/70 via-pln-blue-dark/15 to-transparent" />
      <div class="absolute bottom-0 left-0 right-0 h-1 bg-pln-yellow" />
    </div>

    <!-- Left column: clean white card -->
    <section class="flex-1 flex items-center justify-center px-4 py-6 sm:p-10 -mt-8 md:mt-0 relative z-10">
      <div class="w-full max-w-[420px] rounded-2xl bg-white border border-slate-200/90 shadow-[0_12px_40px_-12px_rgba(0,43,91,0.12)] p-6 sm:p-9">
        <div class="flex flex-col gap-5">
          <div class="animate-element animate-delay-100">
            <img :src="props.logoSrc" alt="Logo PLN Indonesia Power" class="h-9 sm:h-10 w-auto object-contain" />
          </div>

          <div class="pt-1">
            <div class="animate-element animate-delay-100 flex items-center gap-2.5">
              <span class="inline-block w-1.5 h-8 rounded-full bg-pln-yellow" />
              <h1 class="text-3xl font-extrabold leading-none tracking-tight text-pln-blue-dark">
                {{ props.title }}
              </h1>
            </div>
            <p class="animate-element animate-delay-200 text-slate-500 text-sm mt-2.5 leading-relaxed">
              {{ props.description }}
            </p>
          </div>

          <div
            v-if="props.error"
            class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 font-medium"
          >
            <div class="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
            <span>{{ props.error }}</span>
          </div>

          <div
            v-if="props.infoMessage"
            class="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-pln-blue-dark text-xs flex items-start gap-2.5 font-medium"
          >
            <ShieldCheck class="w-4 h-4 text-pln-blue flex-shrink-0 mt-0.5" />
            <span>{{ props.infoMessage }}</span>
          </div>

          <form class="space-y-4" @submit.prevent="emit('submit')">
            <div class="animate-element animate-delay-300">
              <label for="usernameOrEmail" class="block text-xs font-semibold text-slate-700 mb-1.5">
                Email / Username
              </label>
              <div class="rounded-xl border border-slate-200 bg-slate-50/70 transition-all focus-within:border-pln-blue focus-within:bg-white focus-within:ring-4 focus-within:ring-pln-blue/10">
                <div class="relative flex items-center">
                  <User class="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="usernameOrEmail"
                    name="email"
                    type="text"
                    autocomplete="username"
                    :value="props.email"
                    required
                    class="w-full bg-transparent text-sm text-slate-800 py-3 pl-10 pr-4 rounded-xl focus:outline-none"
                    @input="emit('update:email', ($event.target as HTMLInputElement).value)"
                  />
                </div>
              </div>
            </div>

            <div class="animate-element animate-delay-400">
              <label for="password" class="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div class="rounded-xl border border-slate-200 bg-slate-50/70 transition-all focus-within:border-pln-blue focus-within:bg-white focus-within:ring-4 focus-within:ring-pln-blue/10">
                <div class="relative flex items-center">
                  <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="password"
                    name="password"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    :value="props.password"
                    required
                    class="w-full bg-transparent text-sm text-slate-800 py-3 pl-10 pr-11 rounded-xl focus:outline-none"
                    @input="emit('update:password', ($event.target as HTMLInputElement).value)"
                  />
                  <button
                    type="button"
                    :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'"
                    class="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-pln-blue transition-colors cursor-pointer"
                    @click="showPassword = !showPassword"
                  >
                    <EyeOff v-if="showPassword" class="w-4 h-4 pointer-events-none" />
                    <Eye v-else class="w-4 h-4 pointer-events-none" />
                  </button>
                </div>
              </div>
            </div>

            <div class="animate-element animate-delay-500 flex items-center justify-between text-xs pt-0.5">
              <label class="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  :checked="props.rememberMe"
                  class="custom-checkbox"
                  @change="emit('update:rememberMe', ($event.target as HTMLInputElement).checked)"
                />
                <span class="text-slate-600 font-medium">Tetap masuk</span>
              </label>
              <button
                type="button"
                class="text-pln-blue hover:text-pln-blue-dark font-semibold hover:underline cursor-pointer"
                @click="emit('resetPassword')"
              >
                Lupa kata sandi?
              </button>
            </div>

            <button
              type="submit"
              :disabled="props.loading"
              class="animate-element animate-delay-600 w-full rounded-xl bg-pln-blue hover:bg-pln-blue-dark py-3.5 px-5 font-bold text-sm text-white shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <template v-if="props.loading">
                <span class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Memverifikasi...</span>
              </template>
              <template v-else>
                <span>Masuk</span>
                <ArrowRight class="w-4 h-4" />
              </template>
            </button>
          </form>
        </div>
      </div>
    </section>

    <!-- Right column: crisp PLN Keramasan hero photo -->
    <section class="hidden md:block flex-1 relative p-4 min-h-[100dvh] z-10">
      <div class="animate-slide-right animate-delay-300 absolute inset-4 rounded-2xl overflow-hidden shadow-lg border border-slate-200">
        <img
          :src="props.heroImageSrc"
          alt="PLN Indonesia Power UBP Keramasan"
          class="w-full h-full object-cover object-center"
        />
      </div>
    </section>
  </div>
</template>
