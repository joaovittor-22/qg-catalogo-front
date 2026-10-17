<script setup lang="ts">
import { brandLabel, type CardBrand } from '../utils/card'

/**
 * Selo da bandeira identificada pelos primeiros dígitos do cartão. São selos
 * simples, nas cores de cada bandeira — não reproduzem os logotipos.
 */
const props = defineProps<{ brand: CardBrand; size?: 'sm' | 'md' }>()
const tone: Record<CardBrand, { bg: string; fg: string; text: string }> = {
  visa: { bg: '#1a1f71', fg: '#ffffff', text: 'VISA' },
  mastercard: { bg: '#1f2937', fg: '#ffffff', text: '' },
  amex: { bg: '#2e77bb', fg: '#ffffff', text: 'AMEX' },
  elo: { bg: '#111111', fg: '#ffd200', text: 'elo' },
  hipercard: { bg: '#b3131b', fg: '#ffffff', text: 'HIPER' },
  diners: { bg: '#0079be', fg: '#ffffff', text: 'DINERS' },
  unknown: { bg: '#e7e0cf', fg: '#687068', text: '' },
}
const style = computed(() => ({
  backgroundColor: tone[props.brand].bg,
  color: tone[props.brand].fg,
}))
</script>

<template>
  <span
    class="brand"
    :class="size === 'sm' ? 'brand-sm' : ''"
    :style="style"
    :data-brand="brand"
    role="img"
    :aria-label="brandLabel[brand]"
  >
    <template v-if="brand === 'mastercard'">
      <svg viewBox="0 0 32 20" width="28" height="18" aria-hidden="true">
        <circle cx="11" cy="10" r="8" fill="#eb001b" />
        <circle cx="21" cy="10" r="8" fill="#f79e1b" fill-opacity=".9" />
      </svg>
    </template>
    <template v-else-if="brand === 'unknown'">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <rect
          x="2"
          y="5"
          width="20"
          height="14"
          rx="2.5"
          stroke="currentColor"
          stroke-width="1.8"
        />
        <path d="M2 10h20" stroke="currentColor" stroke-width="1.8" />
      </svg>
    </template>
    <template v-else>{{ tone[brand].text }}</template>
  </span>
</template>

<style scoped>
.brand {
  display: inline-grid;
  min-width: 3.2rem;
  height: 2rem;
  place-items: center;
  border-radius: 0.45rem;
  padding: 0 0.45rem;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.brand-sm {
  min-width: 2.6rem;
  height: 1.5rem;
  font-size: 0.62rem;
}
</style>
