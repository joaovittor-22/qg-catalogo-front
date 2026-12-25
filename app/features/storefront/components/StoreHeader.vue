<script setup lang="ts">
import { Clock3Icon, StoreIcon } from '@lucide/vue'
import type { StoreInfo } from '../types'
import { formatNextOpening } from '~/utils/date'

const props = defineProps<{
  store: StoreInfo
  open: boolean
  nextOpening?: string
  /** Loja pública não vende nem entrega: sem horário e sem prazo. */
  hideStatus?: boolean
}>()
const opensAt = computed(() => (props.nextOpening ? formatNextOpening(props.nextOpening) : ''))
</script>

<template>
  <header class="store-header">
    <div class="awning" aria-hidden="true" />
    <div class="header-content">
      <div class="store-avatar">
        <img
          v-if="store.logoUrl"
          :src="store.logoUrl"
          :alt="`Logo de ${store.nomeFantasia ?? 'loja'}`"
          width="64"
          height="64"
        />
        <StoreIcon v-else :size="27" aria-hidden="true" />
      </div>
      <div class="min-w-0 flex-1">
        <p class="truncate font-[var(--font-display)] text-2xl font-extrabold tracking-[-.025em]">
          {{ store.nomeFantasia }}
        </p>
        <div v-if="!hideStatus" class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span class="status-chip" :data-open="open || undefined">
            <span class="status-dot" aria-hidden="true" />{{
              open ? 'Aberto agora' : opensAt ? `Fechado · abre ${opensAt}` : 'Fechado'
            }}
          </span>
          <span v-if="store.tempoEstimadoMin" class="info-chip">
            <Clock3Icon :size="13" aria-hidden="true" />{{ store.tempoEstimadoMin }}–{{
              store.tempoEstimadoMax ?? store.tempoEstimadoMin
            }}
            min
          </span>
        </div>
        <div v-if="$slots.default" class="mt-1.5"><slot /></div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.store-header {
  position: relative;
  margin-inline: calc(var(--gutter-mobile) * -1);
  overflow: hidden;
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(145deg, #fdf9ec, #fffdf6 65%);
}
.awning {
  height: 0.62rem;
  background: repeating-linear-gradient(90deg, var(--color-primary) 0 2rem, #f8e6b9 2rem 4rem);
  box-shadow: 0 2px 0 rgb(23 38 29 / 0.08);
}
.header-content {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--gutter-mobile) var(--space-4);
}
.store-avatar {
  display: grid;
  width: 4rem;
  height: 4rem;
  flex: none;
  place-items: center;
  overflow: hidden;
  border: 3px solid var(--color-surface);
  border-radius: 1.15rem;
  color: var(--color-primary-foreground);
  background: var(--color-primary);
  box-shadow:
    0 0 0 1px var(--color-border),
    var(--shadow-md);
}
.store-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.status-chip,
.info-chip {
  display: inline-flex;
  min-height: 1.75rem;
  align-items: center;
  gap: 0.35rem;
  border-radius: var(--radius-full);
  padding: 0.25rem 0.6rem;
  font-weight: 700;
}
.status-chip {
  color: var(--color-danger);
  background: color-mix(in srgb, var(--color-danger), white 91%);
}
.status-chip[data-open] {
  color: var(--color-success);
  background: color-mix(in srgb, var(--color-success), white 90%);
}
.status-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor, transparent 82%);
}
.info-chip {
  color: var(--color-muted);
  background: var(--color-surface-muted);
}
@media (min-width: 640px) {
  .store-header {
    margin-inline: calc(var(--gutter-desktop) * -1);
  }
  .header-content {
    padding-inline: var(--gutter-desktop);
  }
}
</style>
