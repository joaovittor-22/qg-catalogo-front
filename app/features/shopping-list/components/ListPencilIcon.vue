<script setup lang="ts">
/** Lista com lápis, no traço do Lucide: o conjunto não tem uma que se leia em 16px. */
withDefaults(defineProps<{ size?: number }>(), { size: 24 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M3 5h18M3 12h8M3 19h5" />
    <path d="M18.4 10.6a2 2 0 0 1 2.9 2.9L14.5 20.3 11 21l.7-3.5z" />
  </svg>
</template>
