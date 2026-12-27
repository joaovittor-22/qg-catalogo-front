<script setup lang="ts">
import { errorMessage } from '~/features/billing/utils/errors'
import YearDayField from '~/features/seasonal/components/YearDayField.vue'
import {
  SEASON_TITLES,
  describeSeason,
  toEditable,
  type EditablePeriod,
  type SeasonPeriod,
} from '~/features/seasonal/seasonal'

definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Produtos sazonais — ${BRAND}` })

const { data, status, error, refresh } = await useFetch<SeasonPeriod[]>('/api/admin/sazonais')
const periods = ref<EditablePeriod[]>(toEditable(data.value ?? []))
watch(data, (value) => {
  periods.value = toEditable(value ?? [])
})
const busy = ref(false)
const feedback = ref('')
const failure = ref('')
const changed = computed(
  () => JSON.stringify(periods.value) !== JSON.stringify(toEditable(data.value ?? [])),
)
watch(changed, (value) => {
  if (value) feedback.value = ''
})
const saved = (period: EditablePeriod) => data.value?.find((item) => item.tipo === period.tipo)
const isDefault = (period: EditablePeriod) =>
  period.inicio === saved(period)?.inicioPadrao && period.fim === saved(period)?.fimPadrao
function restore(period: EditablePeriod) {
  period.inicio = saved(period)?.inicioPadrao ?? period.inicio
  period.fim = saved(period)?.fimPadrao ?? period.fim
}

async function save() {
  busy.value = true
  feedback.value = ''
  failure.value = ''
  try {
    data.value = await $fetch<SeasonPeriod[]>('/api/admin/sazonais', {
      method: 'PUT',
      body: { periodos: periods.value },
    })
    await nextTick()
    feedback.value = 'Períodos atualizados. O cardápio já segue as datas novas.'
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Cardápio"
      title="Produtos sazonais"
      description="Fora da época, estes produtos somem do cardápio e da busca, mas continuam ativos aqui no painel e voltam sozinhos no ano seguinte."
    />
    <AdminListSkeleton v-if="status === 'pending' && !data" />
    <ErrorState v-else-if="error" title="Não foi possível carregar os períodos" @retry="refresh" />
    <div v-else class="max-w-3xl space-y-4">
      <UiCard
        v-for="period in periods"
        :key="period.tipo"
        class="space-y-4"
        :data-testid="`sazonal-${period.tipo}`"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="font-[var(--font-display)] text-xl font-bold">
            {{ SEASON_TITLES[period.tipo] }}
          </h2>
          <UiBadge :tone="saved(period)?.noAr ? 'success' : 'neutral'">{{
            saved(period)?.noAr ? 'No cardápio hoje' : 'Fora de época hoje'
          }}</UiBadge>
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <YearDayField v-model="period.inicio" label="Começa em" :disabled="busy" />
          <YearDayField v-model="period.fim" label="Termina em" :disabled="busy" />
        </div>
        <div class="flex min-h-11 flex-wrap items-center justify-between gap-2">
          <p class="text-sm text-[var(--color-muted)]">
            {{ describeSeason(period) }}
            Produtos ativos: {{ (saved(period)?.produtos ?? 0).toLocaleString('pt-BR') }}.
          </p>
          <UiButton
            v-if="!isDefault(period)"
            size="sm"
            variant="outline"
            :disabled="busy"
            :aria-label="`Voltar ao período sugerido de ${SEASON_TITLES[period.tipo]}`"
            @click="restore(period)"
            >Voltar ao sugerido</UiButton
          >
        </div>
      </UiCard>
      <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">{{ failure }}</p>
      <p v-if="feedback" role="status" class="text-sm font-bold text-[var(--color-success)]">
        {{ feedback }}
      </p>
      <UiButton class="w-full" :disabled="busy || !changed" @click="save">{{
        busy ? 'Salvando…' : changed ? 'Salvar períodos' : 'Tudo salvo'
      }}</UiButton>
      <p class="text-sm text-[var(--color-muted)]">
        Para mostrar sempre, use de 1 de janeiro a 31 de dezembro. Para incluir ou tirar um produto
        destas listas, abra o produto e mude <strong>Aparece no cardápio</strong>.
      </p>
    </div>
  </div>
</template>
