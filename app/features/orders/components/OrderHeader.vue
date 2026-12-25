<script setup lang="ts">
import { ChevronLeftIcon, StoreIcon } from '@lucide/vue'

defineProps<{
  eyebrow: string
  title: string
  /** Para onde a logo leva: o início da loja. */
  homeTo: string
  storeName?: string
  logoUrl?: string
  backLabel: string
}>()
defineEmits<{ back: [] }>()
const photo = usePhoto()
</script>

<template>
  <header class="order-header">
    <button type="button" class="back" :aria-label="backLabel" @click="$emit('back')">
      <ChevronLeftIcon :size="20" aria-hidden="true" />
    </button>
    <div class="min-w-0 flex-1">
      <p class="eyebrow truncate">{{ eyebrow }}</p>
      <h1 class="truncate font-[var(--font-display)] text-xl font-bold">{{ title }}</h1>
    </div>
    <NuxtLink :to="homeTo" class="logo" :aria-label="`Voltar ao início de ${storeName ?? 'loja'}`">
      <img v-if="logoUrl" :src="photo(logoUrl, 'p')" alt="" width="44" height="44" />
      <StoreIcon v-else :size="22" aria-hidden="true" />
    </NuxtLink>
  </header>
</template>

<style scoped>
.order-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-inline: calc(var(--gutter-mobile) * -1);
  padding: var(--space-4) var(--gutter-mobile) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, #fdf9ec, var(--color-surface));
}
.back {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-full);
  background: var(--color-surface-muted);
}
.logo {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  overflow: hidden;
  border-radius: 0.85rem;
  color: var(--color-primary-foreground);
  background: var(--color-primary);
  box-shadow:
    0 0 0 1px var(--color-border),
    var(--shadow-sm);
}
.logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
@media (min-width: 640px) {
  .order-header {
    margin-inline: calc(var(--gutter-desktop) * -1);
    padding-inline: var(--gutter-desktop);
  }
}
</style>
