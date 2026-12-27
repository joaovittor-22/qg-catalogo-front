<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import OwnBrand from '~/features/segments/components/OwnBrand.vue'
import PhonePrint from '~/features/segments/components/PhonePrint.vue'
import SegmentCards from '~/features/segments/components/SegmentCards.vue'
import { findSegment, segmentCover } from '~/features/segments/segments'

definePageMeta({
  layout: 'site',
  key: (route) => route.path,
  validate: (route) => Boolean(findSegment(route.params.tipo)),
})

const segment = findSegment(useRoute().params.tipo)!
const siteUrl = useSiteUrl()
usePageSeo(() => ({
  title: `Cardápio digital para ${segment.name.toLowerCase()} — ${BRAND}`,
  description: segment.description,
  path: `/para/${segment.slug}`,
  data: [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: BRAND, item: `${siteUrl}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: segment.name,
          item: `${siteUrl}/para/${segment.slug}`,
        },
      ],
    },
  ],
}))
</script>

<template>
  <div>
    <SiteHeader />
    <section class="grid items-center gap-10 py-10 md:grid-cols-[1.2fr_1fr] md:py-16">
      <div>
        <NuxtLink
          to="/#tipos"
          class="eyebrow inline-flex min-h-11 items-center gap-1 hover:underline"
          ><ChevronLeftIcon :size="16" aria-hidden="true" />Todos os tipos de loja</NuxtLink
        >
        <h1
          class="mt-2 font-[var(--font-display)] text-4xl font-extrabold leading-[var(--leading-tight)] tracking-[-.02em] sm:text-5xl"
        >
          {{ segment.headline }}
        </h1>
        <p class="mt-5 max-w-xl text-lg text-[var(--color-muted)]">{{ segment.description }}</p>
        <NuxtLink to="/cadastro" class="mt-8 inline-block w-full sm:w-auto"
          ><UiButton size="lg" class="w-full sm:w-auto" data-testid="cta-cadastro"
            >Criar minha loja grátis</UiButton
          ></NuxtLink
        >
        <p class="mt-3 text-sm text-[var(--color-muted)]">
          Sem cartão de crédito. Comece no plano grátis.
        </p>
      </div>
      <PhonePrint
        :image="segmentCover(segment).replace(/^\/para\/|\.webp$/g, '')"
        :alt="`Loja de demonstração: ${segment.name.toLowerCase()} no catálogo virtual`"
        eager
      />
    </section>

    <section aria-labelledby="casos" class="py-6">
      <h2 id="casos" class="font-[var(--font-display)] text-3xl font-extrabold tracking-[-.02em]">
        Como funciona para {{ segment.yours }}
      </h2>
      <ol class="mt-8 space-y-14 md:space-y-20" data-testid="casos-de-uso">
        <li
          v-for="(item, index) in segment.cases"
          :key="item.title"
          class="grid items-center gap-6 md:grid-cols-2 md:gap-12"
        >
          <div :class="index % 2 ? 'md:order-2' : ''">
            <h3 class="font-[var(--font-display)] text-2xl font-bold sm:text-3xl">
              {{ item.title }}
            </h3>
            <p class="mt-3 max-w-lg text-lg text-[var(--color-muted)]">{{ item.text }}</p>
          </div>
          <PhonePrint :image="item.image" :alt="item.alt" />
        </li>
      </ol>
      <p class="mt-8 text-sm text-[var(--color-muted)]">
        Telas reais do app, com lojas de demonstração. Produtos e preços são exemplos.
      </p>
    </section>

    <OwnBrand :yours="segment.yours" />

    <SignupCallout
      :title="`Ponha ${segment.yours} no ar hoje`"
      text="Cadastre a loja, importe os produtos e mande o link para os clientes."
    />

    <section aria-labelledby="outros" class="pb-10">
      <h2 id="outros" class="font-[var(--font-display)] text-2xl font-extrabold">
        Outros tipos de loja
      </h2>
      <SegmentCards class="mt-6" :except="segment.slug" />
    </section>
    <SiteFooter />
  </div>
</template>
