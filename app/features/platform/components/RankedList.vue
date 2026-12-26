<script setup lang="ts">
defineProps<{
  title: string
  hint?: string
  items: Array<{ name: string; detail?: string; total: number }>
  empty: string
}>()
</script>

<template>
  <UiCard>
    <h3 class="font-bold">{{ title }}</h3>
    <p v-if="hint" class="text-sm text-[var(--color-muted)]">{{ hint }}</p>
    <p v-if="!items.length" class="mt-4 text-sm text-[var(--color-muted)]">{{ empty }}</p>
    <ol v-else class="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
      <li v-for="(item, index) in items" :key="index">
        <div class="flex justify-between gap-3 text-sm">
          <span class="min-w-0 break-words"
            >{{ item.name }}
            <span v-if="item.detail" class="text-[var(--color-muted)]"
              >· {{ item.detail }}</span
            ></span
          >
          <strong class="tabular-nums">{{ item.total.toLocaleString('pt-BR') }}</strong>
        </div>
        <div class="mt-1 h-1.5 rounded-full bg-[var(--color-surface-muted)]" aria-hidden="true">
          <div
            class="h-full rounded-full bg-[var(--color-primary)]"
            :style="{ width: `${(item.total / (items[0]?.total || 1)) * 100}%` }"
          />
        </div>
      </li>
    </ol>
  </UiCard>
</template>
