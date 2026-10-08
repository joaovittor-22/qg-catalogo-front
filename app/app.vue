<script setup lang="ts">
const routeLoading = ref(false)
const nuxtApp = useNuxtApp()
const requestLoading = useAppLoading()

nuxtApp.hook('page:start', () => {
  routeLoading.value = true
})
nuxtApp.hook('page:finish', () => {
  routeLoading.value = false
})
nuxtApp.hook('app:error', () => {
  routeLoading.value = false
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppLoadingOverlay
    :show="routeLoading || requestLoading.visible.value"
    :label="routeLoading ? 'Abrindo o mercadinho…' : 'Arrumando suas compras…'"
  />
</template>
