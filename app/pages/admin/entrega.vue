<script setup lang="ts">
import { MapPinIcon, PlusIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
type Range = components['schemas']['FaixaEntregaResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const {
  data: ranges,
  status,
  error,
  refresh,
} = await useFetch<Range[]>('/api/admin/empresa/faixas-entrega')
const form = reactive({ ateKm: 1, frete: 0, tempoMin: 20, tempoMax: 40 })
const busy = ref(false)
const removing = ref<number>()
const formError = ref('')
const orderedRanges = computed(() =>
  [...(ranges.value ?? [])].sort((a, b) => (a.ateKm ?? 0) - (b.ateKm ?? 0)),
)
async function add() {
  formError.value = ''
  if (form.ateKm <= 0 || form.frete < 0 || form.tempoMin < 0 || form.tempoMax < form.tempoMin) {
    formError.value =
      'Revise distância, frete e tempos. O tempo máximo deve ser maior ou igual ao mínimo.'
    return
  }
  if (orderedRanges.value.some((item) => item.ateKm === form.ateKm)) {
    formError.value = 'Já existe uma faixa com essa distância máxima.'
    return
  }
  busy.value = true
  try {
    await $fetch('/api/admin/empresa/faixas-entrega', { method: 'POST', body: form })
    await refresh()
    form.ateKm = (orderedRanges.value.at(-1)?.ateKm ?? 0) + 1
  } finally {
    busy.value = false
  }
}
async function remove(id: number) {
  removing.value = id
  try {
    await $fetch(`/api/admin/empresa/faixas-entrega/${id}`, { method: 'DELETE' })
    await refresh()
  } finally {
    removing.value = undefined
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Logística"
      title="Faixas de entrega"
      description="Defina distância, frete e prazo estimado por região."
    /><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar as faixas"
      @retry="refresh"
    />
    <div v-else class="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
      <div class="space-y-3">
        <EmptyState
          v-if="!ranges?.length"
          title="Nenhuma faixa cadastrada"
          description="Crie a primeira faixa para habilitar entregas."
        /><UiCard
          v-for="(range, index) in orderedRanges"
          :key="range.id"
          class="flex items-center gap-4"
          ><span
            class="grid size-12 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
            ><MapPinIcon
          /></span>
          <div class="flex-1">
            <strong>Até {{ range.ateKm }} km</strong>
            <p class="text-sm text-[var(--color-muted)]">
              {{ range.tempoMin }}–{{ range.tempoMax }} min
            </p>
          </div>
          <MoneyDisplay :value="range.frete ?? 0" /><UiButton
            v-if="range.id"
            size="icon"
            variant="ghost"
            :disabled="removing === range.id"
            :aria-label="`Excluir faixa ${index + 1}`"
            @click="remove(range.id)"
            ><Trash2Icon :size="18" /></UiButton
        ></UiCard>
      </div>
      <UiCard class="sticky top-6 space-y-4"
        ><h2 class="font-[var(--font-display)] text-xl font-bold">Nova faixa</h2>
        <div class="grid grid-cols-2 gap-3">
          <label class="text-sm font-bold"
            >Até (km)<UiInput v-model="form.ateKm" type="number" step="0.1" class="mt-1" /></label
          ><label class="text-sm font-bold"
            >Frete (R$)<UiInput v-model="form.frete" mask="currency" class="mt-1" /></label
          ><label class="text-sm font-bold"
            >Tempo mín.<UiInput v-model="form.tempoMin" type="number" class="mt-1" /></label
          ><label class="text-sm font-bold"
            >Tempo máx.<UiInput v-model="form.tempoMax" type="number" class="mt-1"
          /></label>
        </div>
        <p v-if="formError" role="alert" class="text-sm text-[var(--color-danger)]">
          {{ formError }}
        </p>
        <UiButton class="w-full" :disabled="busy" @click="add"
          ><PlusIcon :size="17" />Adicionar faixa</UiButton
        ></UiCard
      >
    </div>
  </div>
</template>
