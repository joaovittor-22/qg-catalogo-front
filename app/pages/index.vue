<script setup lang="ts">
definePageMeta({ layout: 'storefront' })
useHead({ title: 'Mesa — Cardápio virtual' })
</script>

<template>
  <div>
    <header class="flex items-center justify-between">
      <AppLogo /><UiBadge tone="success">Online</UiBadge>
    </header>
    <section class="py-14 text-center sm:py-20">
      <p class="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
        Cardápio virtual
      </p>
      <h1
        class="mx-auto mt-3 max-w-xl font-[var(--font-display)] text-4xl font-bold leading-[var(--leading-tight)] sm:text-5xl"
      >
        Uma base sólida para vender bem.
      </h1>
      <p class="mx-auto mt-5 max-w-lg text-[var(--color-muted)]">
        Foundations acessíveis, mobile-first e integradas ao contrato real da API.
      </p>
      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <NuxtLink to="/loja"><UiButton size="lg">Ver storefront</UiButton></NuxtLink>
        <NuxtLink to="/admin"
          ><UiButton size="lg" variant="outline">Abrir painel</UiButton></NuxtLink
        >
      </div>
    </section>
    <div class="grid gap-4 sm:grid-cols-3">
      <UiCard
        ><UiBadge>Mobile-first</UiBadge>
        <h2 class="mt-4 font-[var(--font-display)] text-xl font-bold">Feito para o toque</h2>
        <p class="mt-2 text-sm text-[var(--color-muted)]">
          Alvos confortáveis e safe areas desde o início.
        </p></UiCard
      >
      <UiCard
        ><UiBadge>OpenAPI</UiBadge>
        <h2 class="mt-4 font-[var(--font-display)] text-xl font-bold">Contrato tipado</h2>
        <p class="mt-2 text-sm text-[var(--color-muted)]">
          Tipos reproduzíveis, gerados da API real.
        </p></UiCard
      >
      <UiCard
        ><UiBadge>Acessível</UiBadge>
        <h2 class="mt-4 font-[var(--font-display)] text-xl font-bold">Sem atalhos</h2>
        <p class="mt-2 text-sm text-[var(--color-muted)]">
          Foco visível, teclado e contraste desde a fundação.
        </p></UiCard
      >
    </div>
  </div>
</template>
