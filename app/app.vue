<script setup lang="ts">
import displayFont from '~/assets/fonts/fraunces-latin.woff2?url'
import textFont from '~/assets/fonts/nunito-sans-latin.woff2?url'

// As fontes chegam junto com a página: sem isso, só seriam pedidas depois do CSS.
useHead({
  link: [textFont, displayFont].map((href) => ({
    rel: 'preload',
    as: 'font',
    type: 'font/woff2',
    href,
    crossorigin: 'anonymous',
  })),
})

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
