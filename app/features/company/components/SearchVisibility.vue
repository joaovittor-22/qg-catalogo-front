<script setup lang="ts">
import { SearchIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'
import { useAuth } from '~/features/auth/composables/useAuth'
import { BUSINESS_TYPES, isBusinessType } from '../business-type'

type Visibility = components['schemas']['BuscaDaLojaResponse']

const { data, error, refresh } = await useFetch<Visibility>('/api/admin/empresa/busca', {
  key: 'empresa-busca',
})
const { user } = useAuth()
// Pôr o nome e o endereço da loja no Google é decisão do dono.
const readOnly = computed(() => user.value?.papel === 'ATENDENTE')
const saving = ref(false)
const message = ref<{ tone: 'success' | 'danger'; text: string }>()

async function save(change: Partial<Visibility>) {
  if (!data.value || saving.value) return
  const { ramo, naBusca } = { ...data.value, ...change }
  saving.value = true
  message.value = undefined
  try {
    data.value = await $fetch<Visibility>('/api/admin/empresa/busca', {
      method: 'PUT',
      body: { ramo, naBusca: naBusca ?? false },
    })
    message.value = {
      tone: 'success',
      text:
        change.naBusca === undefined
          ? 'Tipo de comércio salvo.'
          : change.naBusca
            ? 'Pronto. O Google costuma levar de alguns dias a algumas semanas para mostrar a loja.'
            : 'Pronto. O Google pode levar alguns dias para tirar a loja dos resultados.',
    }
  } catch (failure) {
    message.value = {
      tone: 'danger',
      text: errorMessage(failure, 'Não foi possível salvar. Tente de novo.'),
    }
  } finally {
    saving.value = false
  }
}
function onTypeChange(event: Event) {
  const { value } = event.target as HTMLSelectElement
  if (isBusinessType(value)) void save({ ramo: value })
}
</script>

<template>
  <!-- A loja pública não é um comércio: ela está sempre no buscador, como lista de compras. -->
  <UiCard v-if="error || data?.tipo !== 'PUBLICA'" class="space-y-4" data-testid="loja-no-google">
    <div class="flex items-start gap-3">
      <span
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
        ><SearchIcon :size="20" aria-hidden="true"
      /></span>
      <div>
        <h2 class="font-[var(--font-display)] text-xl font-bold">A loja no Google</h2>
        <p class="mt-1 text-sm text-[var(--color-muted)]">
          Ajuda quem busca o nome da sua loja a encontrar a sua página. Quem decide a ordem dos
          resultados é o Google.
        </p>
      </div>
    </div>
    <ErrorState v-if="error" title="Não foi possível carregar esta parte" @retry="refresh" />
    <template v-else-if="data">
      <label class="block border-t border-[var(--color-border)] pt-4 text-sm font-bold"
        >Tipo de comércio
        <select
          :value="data.ramo ?? ''"
          :disabled="saving || readOnly"
          data-testid="empresa-ramo"
          class="mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-normal"
          @change="onTypeChange"
        >
          <option value="" disabled>Escolha</option>
          <option v-for="type in BUSINESS_TYPES" :key="type.value" :value="type.value">
            {{ type.label }}
          </option>
        </select></label
      >
      <div
        class="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4"
      >
        <div>
          <p class="text-sm font-bold">Mostrar a minha loja</p>
          <p class="text-xs text-[var(--color-muted)]">
            Vão para o Google o nome, o tipo de comércio, a descrição, o endereço, o telefone, os
            horários, o Instagram e a logo que estão nesta página. A loja também entra na lista da
            página inicial do {{ BRAND }}. Desligado, a sua página pede para ficar fora do Google.
          </p>
        </div>
        <UiSwitch
          :model-value="data.naBusca ?? false"
          class="flex-none"
          aria-label="Mostrar a minha loja no Google"
          :disabled="saving || readOnly"
          data-testid="mostrar-no-google"
          @update:model-value="save({ naBusca: $event })"
        />
      </div>
      <p v-if="readOnly" class="text-xs text-[var(--color-muted)]">
        Só o administrador da loja muda esta parte.
      </p>
      <p
        v-if="message"
        role="status"
        class="text-sm"
        :class="
          message.tone === 'success' ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
        "
      >
        {{ message.text }}
      </p>
    </template>
  </UiCard>
</template>
