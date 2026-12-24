<script setup lang="ts">
const { user, ensureLoaded } = useAuth();
const { fetchInstansi } = useInstansi();
const { pendingSpbCount, fetchAll } = useInventory();
const route = useRoute();

const collapsed = ref(false);
const mobileOpen = ref(false);

watch(
  () => route.path,
  () => {
    mobileOpen.value = false;
  }
);

onMounted(async () => {
  const current = ensureLoaded();
  if (!current) {
    await navigateTo('/login');
    return;
  }
  await Promise.all([fetchInstansi(), fetchAll()]);
});
</script>

<template>
  <div class="min-h-screen bg-[#F8FAFC] flex">
    <AppSidebar
      v-if="user"
      :collapsed="collapsed"
      :mobile-open="mobileOpen"
      :user-role="user.role"
      :pending-count="pendingSpbCount"
      @toggle-collapse="collapsed = !collapsed"
      @close-mobile="mobileOpen = false"
    />

    <div
      class="flex-1 flex flex-col min-w-0 transition-all duration-200"
      :class="collapsed ? 'lg:ml-[74px]' : 'lg:ml-[256px]'"
    >
      <AppHeader @toggle-mobile="mobileOpen = true" />

      <main class="flex-1 p-4 md:p-6 lg:p-8 max-w-[1560px] w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
