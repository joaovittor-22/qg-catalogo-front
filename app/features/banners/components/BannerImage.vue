<script setup lang="ts">
import type { StoreBanner } from '../../storefront/types'
import { bannerLink } from '../links'

const props = defineProps<{
  banner: StoreBanner
  slug: string
  width: number
  height: number
  priority?: boolean
}>()
const to = computed(() => bannerLink(props.slug, props.banner))
const NuxtLink = resolveComponent('NuxtLink')
const photo = usePhoto()
</script>

<template>
  <component
    :is="to ? NuxtLink : 'div'"
    v-bind="to ? { to, ariaCurrentValue: 'false' } : {}"
    class="banner-image"
  >
    <img
      :src="photo(banner.imagemUrl, 'm')"
      :alt="banner.descricao"
      :width="width"
      :height="height"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
    />
  </component>
</template>

<style scoped>
.banner-image {
  display: block;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-surface-muted);
}
.banner-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
