<template>
  <div class="space-y-3" aria-label="Carregando dados" aria-busy="true">
    <UiCard v-for="item in 5" :key="item" class="flex items-center gap-3 p-3">
      <UiSkeleton class="size-12 shrink-0" />
      <div class="flex-1">
        <UiSkeleton class="h-4 w-2/5" /><UiSkeleton class="mt-2 h-3 w-3/5" />
      </div>
      <UiSkeleton class="h-7 w-16" />
    </UiCard>
  </div>
</template>
