<script setup lang="ts">
import ShoppingBagLoader from '../../orders/components/ShoppingBagLoader.vue'
</script>

<template>
  <div class="loading-market" aria-label="Carregando cardápio" aria-busy="true">
    <div class="loading-awning" aria-hidden="true" />
    <ShoppingBagLoader compact label="Enchendo as prateleiras…" />
    <div class="mx-auto grid max-w-md gap-3 px-4 sm:grid-cols-2">
      <UiCard v-for="i in 4" :key="i" class="flex gap-3 p-3">
        <UiSkeleton class="size-20 shrink-0" />
        <div class="flex-1">
          <UiSkeleton class="h-4 w-3/4" /><UiSkeleton class="mt-3 h-3 w-full" /><UiSkeleton
            class="mt-4 h-4 w-20"
          />
        </div>
      </UiCard>
    </div>
  </div>
</template>

<style scoped>
.loading-market {
  min-height: 100dvh;
  margin-inline: calc(var(--gutter-mobile) * -1);
  background: linear-gradient(#fffdf6, #f8f3e7);
}
.loading-awning {
  height: 0.65rem;
  background: repeating-linear-gradient(90deg, var(--color-primary) 0 2rem, #f8e6b9 2rem 4rem);
}
</style>
