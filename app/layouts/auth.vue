<script setup lang="ts">
/** Páginas largas, como o cadastro, pedem `definePageMeta({ wide: true })`. */
const wide = computed(() => useRoute().meta.wide === true)
</script>

<template>
  <main
    class="grid min-h-dvh place-items-center bg-[var(--color-background)] p-[var(--gutter-mobile)] pt-[calc(var(--gutter-mobile)+var(--safe-top))] pb-[calc(var(--gutter-mobile)+var(--safe-bottom))]"
  >
    <div :class="['w-full', wide ? 'max-w-2xl' : 'max-w-md']"><slot /></div>
  </main>
</template>
