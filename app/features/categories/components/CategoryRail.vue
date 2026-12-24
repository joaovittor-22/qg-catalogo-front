<script setup lang="ts">
import { LayoutGridIcon } from '@lucide/vue'
import type { Category } from '../../storefront/types'
import { categoryIcon } from '../icons'

const props = defineProps<{
  categories: Category[]
  /** Sem valor, "Todos"; `null`, nenhum (uma seção como "Especial de Natal" está aberta). */
  activeId?: number | null
}>()
defineEmits<{ select: [id?: number] }>()
const rail = useTemplateRef<HTMLElement>('rail')
const chips = computed(() =>
  props.categories.map((category) => ({ category, ...categoryIcon(category.nome) })),
)

watch(
  () => props.activeId,
  async () => {
    await nextTick()
    const active = rail.value?.querySelector<HTMLElement>('[data-active="true"]')
    active?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  },
)
</script>

<template>
  <nav ref="rail" class="category-rail" aria-label="Categorias">
    <button
      class="category-pill"
      :data-active="activeId === undefined"
      :aria-pressed="activeId === undefined"
      @click="$emit('select', undefined)"
    >
      <span class="pill-icon"><LayoutGridIcon :size="16" aria-hidden="true" /></span>Todos
    </button>
    <button
      v-for="{ category, icon, color } in chips"
      :key="category.id"
      class="category-pill"
      :data-active="activeId === category.id"
      :aria-pressed="activeId === category.id"
      @click="$emit('select', category.id)"
    >
      <span class="pill-icon" :style="{ '--pill-icon': color }"
        ><component :is="icon" :size="16" aria-hidden="true" /></span
      >{{ category.nome }}
    </button>
  </nav>
</template>

<style scoped>
.category-rail {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  padding: var(--space-3) 0 var(--space-2);
  scrollbar-width: none;
  scroll-snap-type: x proximity;
  overscroll-behavior-inline: contain;
  -webkit-overflow-scrolling: touch;
}
.category-rail::-webkit-scrollbar {
  display: none;
}
.category-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 2.75rem;
  flex: none;
  scroll-snap-align: start;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  padding-inline: 0.4rem var(--space-4);
  font-size: var(--text-sm);
  font-weight: 750;
  transition:
    transform var(--duration-fast),
    background var(--duration-fast),
    color var(--duration-fast);
}
.category-pill:active {
  transform: scale(0.96);
}
.category-pill[data-active='true'] {
  border-color: var(--color-primary);
  color: var(--color-primary-foreground);
  background: var(--color-primary);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}
.pill-icon {
  display: grid;
  width: 2rem;
  aspect-ratio: 1;
  flex: none;
  place-items: center;
  border-radius: var(--radius-full);
  color: var(--pill-icon, var(--color-primary));
  background: color-mix(in srgb, var(--pill-icon, var(--color-primary)), white 86%);
}
.category-pill[data-active='true'] .pill-icon {
  color: var(--color-primary-foreground);
  background: rgb(255 255 255 / 0.18);
}
</style>
