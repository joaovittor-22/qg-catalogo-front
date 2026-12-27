<script setup lang="ts">
import { HeartOffIcon, StoreIcon } from '@lucide/vue'
import { useFavorites } from '~/features/favorites/composables/useFavorites'

definePageMeta({ layout: 'storefront' })
useHead({ title: `Lojas favoritas — ${BRAND}`, meta: [{ name: 'robots', content: 'noindex' }] })
const { stores, loaded, toggle } = useFavorites()
const photo = usePhoto()
</script>

<template>
  <div class="pt-6">
    <h1 class="font-[var(--font-display)] text-3xl font-extrabold tracking-[-.025em]">
      Lojas favoritas
    </h1>
    <p class="mt-1 text-sm text-[var(--color-muted)]">Ficam guardadas só neste aparelho.</p>
    <EmptyState
      v-if="loaded && !stores.length"
      class="mt-5"
      title="Nenhuma loja salva"
      description="Abra o cardápio de uma loja, toque em Opções da loja e escolha Salvar nos favoritos."
    />
    <ul class="mt-5 space-y-3">
      <li v-for="store in stores" :key="store.slug">
        <UiCard class="flex items-center gap-3 p-3">
          <NuxtLink :to="`/${store.slug}`" class="flex min-h-11 min-w-0 flex-1 items-center gap-3">
            <span class="logo">
              <img
                v-if="store.logoUrl"
                :src="photo(store.logoUrl, 'p')"
                alt=""
                width="44"
                height="44"
              />
              <StoreIcon v-else :size="21" aria-hidden="true" />
            </span>
            <strong class="truncate">{{ store.name }}</strong>
          </NuxtLink>
          <UiButton
            size="icon"
            variant="ghost"
            :aria-label="`Tirar ${store.name} dos favoritos`"
            @click="toggle(store)"
            ><HeartOffIcon :size="18" aria-hidden="true"
          /></UiButton>
        </UiCard>
      </li>
    </ul>
  </div>
</template>

<style scoped>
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
}
.logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
