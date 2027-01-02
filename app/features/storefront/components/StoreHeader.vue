<script setup lang="ts">
import { Clock3Icon, StarIcon, StoreIcon } from '@lucide/vue'
import type { StoreInfo } from '../types'
import { describeCount, formatAverage } from '../../ratings/ratings'
import { formatNextOpening } from '~/utils/date'

const props = defineProps<{
  store: StoreInfo
  open: boolean
  nextOpening?: string
  /** Loja pública não vende nem entrega: sem horário e sem prazo. */
  hideStatus?: boolean
  /** Média e total; ausente enquanto ninguém avaliou. */
  rating?: { media: number; total: number }
  /** O que a loja é e onde fica: "Açougue em Goiânia/GO (Vila Nova)". */
  about?: string
  /** Na página inicial da loja, o nome dela é o título da página. */
  mainTitle?: boolean
}>()
defineEmits<{ ratings: [] }>()
const opensAt = computed(() => (props.nextOpening ? formatNextOpening(props.nextOpening) : ''))
const photo = usePhoto()
</script>

<template>
  <header class="store-header">
    <div class="awning" aria-hidden="true" />
    <div class="header-content">
      <div class="store-avatar">
        <img
          v-if="store.logoUrl"
          :src="photo(store.logoUrl, 'p')"
          :alt="`Logo de ${store.nomeFantasia ?? 'loja'}`"
          width="64"
          height="64"
        />
        <StoreIcon v-else :size="27" aria-hidden="true" />
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <component
            :is="mainTitle ? 'h1' : 'p'"
            class="line-clamp-2 min-w-0 flex-1 break-words font-[var(--font-display)] text-[1.35rem] font-extrabold leading-tight tracking-[-.025em] sm:text-2xl"
          >
            {{ store.nomeFantasia }}
          </component>
          <div v-if="$slots.menu" class="-my-2 -mr-2 flex-none"><slot name="menu" /></div>
        </div>
        <p
          v-if="about"
          class="mt-0.5 break-words text-sm text-[var(--color-muted)]"
          data-testid="tipo-e-cidade"
        >
          {{ about }}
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
        <div v-if="rating || $slots.default" class="mt-1.5 flex flex-wrap items-center gap-x-2">
          <button
            v-if="rating"
            type="button"
            class="rating"
            :aria-label="`Nota ${formatAverage(rating.media)} de 5, ${describeCount(rating.total)}. Ver avaliações`"
            data-testid="nota-da-loja"
            @click="$emit('ratings')"
          >
            <span
              ><StarIcon :size="14" aria-hidden="true" />{{ formatAverage(rating.media) }}
              <small>({{ rating.total.toLocaleString('pt-BR') }})</small></span
            >
          </button>
          <slot />
        </div>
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
/* O toque vale 44px; a pílula desenhada tem a altura das outras. */
.rating {
  display: inline-flex;
  min-height: 2.75rem;
  margin-block: -0.5rem;
  align-items: center;
}
.rating span {
  display: inline-flex;
  min-height: 1.75rem;
  align-items: center;
  gap: 0.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  padding-inline: 0.6rem;
  background: var(--color-surface);
  font-size: var(--text-xs);
  font-weight: 800;
}
.rating small {
  font-size: inherit;
  font-weight: 600;
}
.rating svg {
  color: #b7791f;
  fill: #e9a820;
}
.rating:hover span {
  border-color: var(--color-primary);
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
