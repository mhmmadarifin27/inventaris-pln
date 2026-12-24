<script setup lang="ts">
const { config } = useInstansi();
</script>

<template>
  <div class="w-full mb-5 text-black">
    <div class="flex items-center justify-between gap-4 pb-3">
      <div class="flex items-center gap-4">
        <img
          src="/images/pln/logo-danantara.png"
          alt="Danantara Indonesia"
          class="h-10 w-auto object-contain"
        />
        <div class="h-8 w-px bg-slate-300" />
        <img
          src="/images/pln/logo-pln-ip.png"
          alt="PLN Indonesia Power"
          class="h-10 w-auto object-contain"
        />
      </div>
      <div class="text-right leading-tight">
        <p class="text-xs font-extrabold uppercase tracking-wide text-slate-900">
          {{ config.nama_instansi }}
        </p>
        <p class="text-[11px] font-bold uppercase text-pln-blue-dark">
          {{ config.nama_unit }}
        </p>
        <p class="text-[9.5px] text-slate-600 mt-0.5 max-w-xs ml-auto">
          {{ config.alamat }}
        </p>
      </div>
    </div>
    <img
      src="/images/pln/kop-ribbon.png"
      alt="Pita Kop PLN Indonesia Power"
      class="w-full h-2.5 object-cover rounded-sm"
    />
  </div>
</template>
