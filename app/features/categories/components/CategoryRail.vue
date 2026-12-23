<script setup lang="ts">
import type { Category } from '../../storefront/types'

const props = defineProps<{
  categories: Category[]
  /** Sem valor, "Todos"; `null`, nenhum (uma seção como "Especial de Natal" está aberta). */
  activeId?: number | null
}>()
defineEmits<{ select: [id?: number] }>()
const rail = useTemplateRef<HTMLElement>('rail')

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
      Todos
    </button>
    <button
      v-for="category in categories"
      :key="category.id"
      class="category-pill"
      :data-active="activeId === category.id"
      :aria-pressed="activeId === category.id"
      @click="$emit('select', category.id)"
    >
      {{ category.nome }}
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
  min-height: 2.75rem;
  flex: none;
  scroll-snap-align: start;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  padding-inline: var(--space-4);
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
</style>
