<script setup lang="ts">
import { CheckIcon, CircleIcon } from '@lucide/vue'
import { PASSWORD_RULES } from '~/utils/password'

defineProps<{ password: string }>()
</script>

<template>
  <ul class="grid gap-x-3 gap-y-1 text-xs font-normal sm:grid-cols-2" data-testid="regras-senha">
    <li
      v-for="rule in PASSWORD_RULES"
      :key="rule.label"
      class="flex items-center gap-1.5"
      :class="
        rule.ok(password)
          ? 'font-semibold text-[var(--color-primary)]'
          : 'text-[var(--color-muted)]'
      "
      :data-ok="rule.ok(password)"
    >
      <component
        :is="rule.ok(password) ? CheckIcon : CircleIcon"
        :size="13"
        class="shrink-0"
        aria-hidden="true"
      />{{ rule.label }}
    </li>
  </ul>
</template>
