<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from '@lucide/vue'
import type { StoreBanner } from '../../storefront/types'
import BannerImage from './BannerImage.vue'

/** Não passa sozinho: quem lê devagar ou usa leitor de tela controla o ritmo. */
const props = defineProps<{ banners: StoreBanner[]; slug: string; priority?: boolean }>()
const track = useTemplateRef<HTMLElement>('track')
const current = ref(0)

function updateCurrent() {
  const element = track.value
  if (!element) return
  const end = element.scrollWidth - element.clientWidth
  // No fim, o último não encosta na margem: conta por estar no fim.
  current.value =
    element.scrollLeft >= end - 2
      ? props.banners.length - 1
      : Math.round((element.scrollLeft / end) * (props.banners.length - 1))
}
function go(step: number) {
  const slide = track.value?.children[current.value + step] as HTMLElement | undefined
  if (!slide || !track.value) return
  track.value.scrollTo({
    left: slide.offsetLeft - track.value.offsetLeft,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <section
    class="carousel"
    aria-roledescription="carrossel"
    aria-label="Destaques da loja"
    data-testid="carrossel"
  >
    <ul
      ref="track"
      class="carousel-track"
      :data-single="banners.length === 1 || undefined"
      @scroll.passive="updateCurrent"
    >
      <li v-for="(banner, index) in banners" :key="banner.id">
        <BannerImage
          :banner="banner"
          :slug="slug"
          :width="1200"
          :height="560"
          :priority="priority && index === 0"
        />
      </li>
    </ul>
    <template v-if="banners.length > 1">
      <button
        type="button"
        class="carousel-arrow left-2"
        aria-label="Destaque anterior"
        :disabled="current === 0"
        @click="go(-1)"
      >
        <ChevronLeftIcon :size="20" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="carousel-arrow right-2"
        aria-label="Próximo destaque"
        :disabled="current === banners.length - 1"
        @click="go(1)"
      >
        <ChevronRightIcon :size="20" aria-hidden="true" />
      </button>
      <div class="carousel-dots" aria-hidden="true">
        <span
          v-for="(banner, index) in banners"
          :key="banner.id"
          :data-active="index === current || undefined"
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.carousel {
  position: relative;
  min-width: 0;
}
.carousel-track {
  display: flex;
  gap: var(--space-3);
  margin: 0;
  overflow-x: auto;
  padding: 0;
  list-style: none;
  overscroll-behavior-inline: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.carousel-track::-webkit-scrollbar {
  display: none;
}
/* O começo do próximo aparece: mostra que dá para passar. */
.carousel-track > li {
  width: 92%;
  flex: none;
  aspect-ratio: 15 / 7;
  scroll-snap-align: start;
}
.carousel-track[data-single] > li {
  width: 100%;
}
.carousel-arrow {
  position: absolute;
  top: calc(50% - 0.75rem);
  display: none;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  box-shadow: var(--shadow-md);
  transform: translateY(-50%);
}
.carousel-arrow:disabled {
  visibility: hidden;
}
/* No toque a pessoa arrasta; com mouse precisa de botão. */
@media (hover: hover) and (pointer: fine) {
  .carousel-arrow {
    display: grid;
  }
}
.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 0.4rem;
  margin-top: var(--space-2);
}
.carousel-dots span {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: var(--radius-full);
  background: var(--color-border);
  transition: width var(--duration-fast);
}
.carousel-dots span[data-active] {
  width: 1.1rem;
  background: var(--color-primary);
}
</style>
