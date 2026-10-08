<script setup lang="ts">
import { HomeIcon, RefreshCcwIcon, ShoppingBasketIcon } from '@lucide/vue'
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
function retry() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-[var(--color-background)] p-5">
    <section
      class="relative w-full max-w-xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-lg)] sm:p-12"
    >
      <div class="awning absolute inset-x-0 top-0 h-3" aria-hidden="true" />
      <span
        class="mx-auto grid size-16 place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
        ><ShoppingBasketIcon :size="30"
      /></span>
      <p class="mt-6 text-xs font-extrabold uppercase tracking-[.2em] text-[var(--color-primary)]">
        Ops, algo saiu da lista
      </p>
      <h1 class="mt-2 font-[var(--font-display)] text-3xl font-bold">
        {{ notFound ? 'Página não encontrada' : 'Não foi possível abrir esta página' }}
      </h1>
      <p class="mx-auto mt-3 max-w-md text-[var(--color-muted)]">
        {{
          notFound
            ? 'Este endereço não existe ou mudou de lugar.'
            : 'A conexão pode ter oscilado. Seus dados continuam seguros; tente novamente.'
        }}
      </p>
      <div class="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <UiButton @click="retry"><RefreshCcwIcon :size="17" />Tentar novamente</UiButton
        ><NuxtLink to="/"
          ><UiButton class="w-full" variant="outline"
            ><HomeIcon :size="17" />Ir ao início</UiButton
          ></NuxtLink
        >
      </div>
    </section>
  </main>
</template>
