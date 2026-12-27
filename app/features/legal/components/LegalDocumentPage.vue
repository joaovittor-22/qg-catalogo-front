<script setup lang="ts">
import type { components } from '../../../../shared/api/generated/schema'
import LegalText from './LegalText.vue'

type Document = components['schemas']['DocumentoResponse']

const props = defineProps<{ type: 'termos' | 'privacidade' | 'privacidade-clientes' }>()
const { data: doc, error } = await useFetch<Document>(() => `/api/legal/${props.type}`)

const publishedAt = computed(() =>
  doc.value?.publicadoEm
    ? new Date(doc.value.publicadoEm).toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '',
)
const other = computed(() =>
  props.type === 'termos'
    ? { to: '/privacidade', label: 'Política de Privacidade' }
    : props.type === 'privacidade'
      ? { to: '/termos', label: 'Termos de Uso' }
      : null,
)
useHead({ title: () => `${doc.value?.titulo ?? 'Documento'} — ${BRAND}` })
</script>

<template>
  <UiCard>
    <AppLogo />
    <div v-if="error" class="mt-6" role="alert">
      <h1 class="font-[var(--font-display)] text-2xl font-bold">Documento indisponível</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]">
        Não foi possível carregar o texto agora. Tente de novo em instantes.
      </p>
    </div>
    <template v-else-if="doc">
      <h1 class="mt-6 font-[var(--font-display)] text-3xl font-bold" data-testid="titulo-legal">
        {{ doc.titulo }}
      </h1>
      <p class="mt-1 text-sm text-[var(--color-muted)]" data-testid="versao-legal">
        Versão {{ doc.versao }} · publicada em {{ publishedAt }}
      </p>
      <LegalText class="mt-6" :text="doc.conteudo ?? ''" />
      <p
        v-if="other"
        class="mt-8 border-t border-[var(--color-border)] pt-4 text-sm text-[var(--color-muted)]"
      >
        Leia também:
        <NuxtLink
          :to="other.to"
          class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >{{ other.label }}</NuxtLink
        >
      </p>
    </template>
  </UiCard>
</template>
