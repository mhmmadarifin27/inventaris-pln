<script setup lang="ts">
withDefaults(
  defineProps<{
    src?: string | null;
    alt?: string;
    sizeClass?: string;
  }>(),
  {
    src: null,
    alt: 'Foto Profil',
    sizeClass: 'w-8 h-8',
  }
);
</script>

<template>
  <div
    class="rounded-full overflow-hidden flex-shrink-0 bg-[#DFE5E7] flex items-end justify-center ring-1 ring-slate-200"
    :class="sizeClass"
  >
    <img
      v-if="src"
      :src="src"
      :alt="alt"
      class="w-full h-full object-cover"
    />
    <!-- Classic WhatsApp-style blank profile silhouette -->
    <svg
      v-else
      viewBox="0 0 24 24"
      class="w-full h-full text-white"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.5" r="4.2" />
      <path d="M4.2 21.5c.7-4.1 3.7-6.5 7.8-6.5s7.1 2.4 7.8 6.5H4.2z" />
    </svg>
  </div>
</template>
