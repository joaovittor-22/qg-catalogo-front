<script setup lang="ts">
import type { components } from '../../../../shared/api/generated/schema'
import { businessType } from '../../company/business-type'

/** As lojas que vendem e autorizaram aparecer: o link com o nome também ajuda o buscador a achá-las. */
defineProps<{ stores: components['schemas']['LojaPublicaResponse'][] }>()
</script>

<template>
  <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="store in stores" :key="store.slug">
      <NuxtLink
        :to="`/${store.slug}`"
        class="flex min-h-11 flex-col justify-center rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 hover:border-[var(--color-primary)]"
      >
        <span class="break-words font-semibold">{{ store.nome }}</span>
        <span class="text-sm text-[var(--color-muted)]">{{ businessType(store.ramo).search }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
