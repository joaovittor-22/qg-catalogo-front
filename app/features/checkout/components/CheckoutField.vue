<script setup lang="ts">
defineProps<{ id: string; label: string; error?: string; hint?: string }>()
</script>

<template>
  <label class="block text-sm font-semibold" :for="id"
    >{{ label }}<slot /><span
      v-if="error"
      :id="`${id}-error`"
      class="mt-1 block text-xs text-[var(--color-danger)]"
      >{{ error }}</span
    ><span v-else-if="hint" class="mt-1 block text-xs font-normal text-[var(--color-muted)]">{{
      hint
    }}</span></label
  >
</template>
