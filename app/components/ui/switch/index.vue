<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <SwitchRoot
    v-model="model"
    class="relative h-7 w-12 rounded-[var(--radius-full)] bg-[var(--color-border)] transition-colors data-[state=checked]:bg-[var(--color-primary)]"
  >
    <SwitchThumb
      class="block size-5 translate-x-1 rounded-[var(--radius-full)] bg-white shadow-[var(--shadow-sm)] transition-transform data-[state=checked]:translate-x-6"
    />
  </SwitchRoot>
</template>
