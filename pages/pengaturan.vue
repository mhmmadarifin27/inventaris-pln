<script setup lang="ts">
import { User, Building2, Users } from 'lucide-vue-next';

const { isAdmin } = useAuth();
const activeTab = ref<'profil' | 'instansi' | 'bidang'>('profil');
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-extrabold text-slate-900">Pengaturan &amp; Profil</h1>
      <p class="text-xs text-slate-500 mt-0.5">
        Kelola akun pribadi, identitas unit PLN Indonesia Power, dan daftar bidang pemohon
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
        :class="activeTab === 'profil' ? 'bg-pln-blue text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
        @click="activeTab = 'profil'"
      >
        <User class="w-4 h-4" />
        <span>Profil &amp; Sandi</span>
      </button>

      <button
        v-if="isAdmin"
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
        :class="activeTab === 'instansi' ? 'bg-pln-blue text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
        @click="activeTab = 'instansi'"
      >
        <Building2 class="w-4 h-4" />
        <span>Unit &amp; Pejabat</span>
      </button>

      <button
        v-if="isAdmin"
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
        :class="activeTab === 'bidang' ? 'bg-pln-blue text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
        @click="activeTab = 'bidang'"
      >
        <Users class="w-4 h-4" />
        <span>Bidang &amp; PJ</span>
      </button>
    </div>

    <ProfilTab v-if="activeTab === 'profil'" />
    <InstansiTab v-else-if="activeTab === 'instansi' && isAdmin" />
    <BidangTab v-else-if="activeTab === 'bidang' && isAdmin" />
  </div>
</template>
