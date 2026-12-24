<script setup lang="ts">
const { ensureLoaded } = useAuth();

onMounted(() => {
  const user = ensureLoaded();
  navigateTo(user ? '/dashboard' : '/login', { replace: true });
});
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-white">
    <div class="flex flex-col items-center gap-3">
      <img src="/images/pln/logo-pln-ip.png" alt="SIGUDA" class="h-10 w-auto object-contain" />
      <p class="text-xs font-semibold text-slate-500">Memuat SIGUDA...</p>
    </div>
  </div>
</template>
