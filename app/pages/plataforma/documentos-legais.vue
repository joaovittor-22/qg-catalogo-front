<script setup lang="ts">
import LegalEditor from '~/features/legal/components/LegalEditor.vue'

definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: 'Termos e privacidade — Administração da plataforma' })

const tabs = [
  { value: 'termos', label: 'Termos de Uso' },
  { value: 'privacidade', label: 'Política de Privacidade' },
  { value: 'privacidade-clientes', label: 'Privacidade (clientes)' },
  { value: 'entregador', label: 'Termos do Entregador' },
] as const
const active = ref<(typeof tabs)[number]['value']>('termos')
</script>

<template>
  <div>
    <PageHeader
      eyebrow="LGPD"
      title="Termos e privacidade"
      description="Os textos que o lojista aceita ao se cadastrar, o aviso de privacidade de quem compra (link no checkout) e os termos que o entregador aceita ao entrar no app. Editar publica uma versão nova; as anteriores ficam arquivadas."
    />
    <p
      class="mb-4 rounded-xl bg-[var(--color-surface-muted)] p-3 text-sm text-[var(--color-muted)]"
    >
      Os textos iniciais seguem a LGPD, mas são um modelo: peça a revisão de um advogado antes de
      abrir o cadastro ao público.
    </p>
    <div
      role="tablist"
      aria-label="Documento"
      class="mb-4 flex gap-1 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-1"
    >
      <button
        v-for="tab in tabs"
        :id="`aba-${tab.value}`"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="active === tab.value"
        :aria-controls="`painel-${tab.value}`"
        :data-testid="`aba-${tab.value}`"
        class="min-h-11 flex-1 rounded-[var(--radius-sm)] px-3 text-sm font-semibold"
        :class="active === tab.value ? 'bg-[var(--color-surface)] shadow-[var(--shadow-sm)]' : ''"
        @click="active = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>
    <!-- Os dois editores ficam montados: trocar de aba não perde o que foi digitado. -->
    <div
      v-for="tab in tabs"
      v-show="active === tab.value"
      :id="`painel-${tab.value}`"
      :key="tab.value"
      role="tabpanel"
      :aria-labelledby="`aba-${tab.value}`"
    >
      <LegalEditor :type="tab.value" :label="tab.label" />
    </div>
  </div>
</template>
