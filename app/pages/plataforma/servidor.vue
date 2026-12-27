<script setup lang="ts">
import { CircleCheckIcon, CircleXIcon } from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
import BarSeries from '~/features/platform/components/BarSeries.vue'
import { halfHourPeaks } from '~/features/platform/series'
import { formatDateTime, formatTime } from '~/utils/date'

type Server = components['schemas']['ServidorResponse']

definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: `Servidor — ${BRAND}` })
const { data, status, error, refresh } = await useFetch<Server>('/api/platform/servidor')
// O servidor é verificado a cada minuto.
useIntervalFn(() => void refresh(), 60_000)

const headline = computed(() => {
  const open = data.value?.ocorrencias?.filter((item) => !item.fim).length ?? 0
  switch (data.value?.situacao) {
    case 'OK':
      return { tone: 'success' as const, text: 'Tudo funcionando' }
    case 'PROBLEMA':
      return {
        tone: 'danger' as const,
        text: open === 1 ? '1 problema agora' : `${open} problemas agora`,
      }
    case 'VIGIA_PARADO':
      return { tone: 'danger' as const, text: 'A verificação parou: os dados abaixo são antigos' }
    default:
      return { tone: 'warning' as const, text: 'A verificação do servidor não está instalada' }
  }
})
const gigabytes = (mb = 0) =>
  `${(mb / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} GB`
const meters = computed(() => {
  const now = data.value?.medidas
  if (!now) return []
  return [
    {
      label: 'Processador',
      value: now.cpu,
      limit: 90,
      hint: `carga ${now.carga?.toLocaleString('pt-BR')} em ${now.nucleos} núcleos`,
    },
    {
      label: 'Memória',
      value: now.memoria,
      limit: 90,
      hint: `${gigabytes(now.memoriaLivreMb)} livres de ${gigabytes(now.memoriaTotalMb)}`,
    },
    { label: 'Memória de reserva', value: now.swap, limit: 101, hint: 'em disco (swap)' },
    { label: 'Disco', value: now.disco, limit: 85, hint: 'espaço usado' },
  ]
})
const cpuBars = computed(() =>
  halfHourPeaks(
    (data.value?.historico ?? []).map(({ em, cpu }) => ({ em, value: cpu })),
    formatTime,
  ),
)
const memoryBars = computed(() =>
  halfHourPeaks(
    (data.value?.historico ?? []).map(({ em, memoria }) => ({ em, value: memoria })),
    formatTime,
  ),
)
const asPercent = (value: number) => `${value}%`
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Administração da plataforma"
      title="Servidor"
      description="Serviços no ar, processador, memória e disco, verificados a cada minuto."
    />
    <AdminListSkeleton v-if="status === 'pending' && !data" />
    <ErrorState
      v-else-if="error"
      title="Não foi possível ver a situação do servidor"
      @retry="refresh"
    />
    <div v-else-if="data" class="space-y-4">
      <UiCard class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <UiBadge :tone="headline.tone" class="text-sm" data-testid="situacao">{{
            headline.text
          }}</UiBadge>
          <ClientOnly>
            <p v-if="data.verificadoEm" class="mt-2 text-sm text-[var(--color-muted)]">
              Última verificação em {{ formatDateTime(data.verificadoEm) }}
            </p>
          </ClientOnly>
        </div>
        <p v-if="data.verificadoEm" class="text-sm text-[var(--color-muted)]">
          {{
            data.avisaPorEmail
              ? 'Os avisos também chegam por e-mail.'
              : 'Os avisos por e-mail estão desligados.'
          }}
        </p>
      </UiCard>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UiCard v-for="meter in meters" :key="meter.label">
          <p class="text-sm text-[var(--color-muted)]">{{ meter.label }}</p>
          <strong class="font-[var(--font-display)] text-3xl">{{
            meter.value === undefined ? '—' : `${meter.value}%`
          }}</strong>
          <span
            v-if="(meter.value ?? 0) >= meter.limit"
            class="ml-2 text-sm font-bold text-[var(--color-danger)]"
            >alto</span
          >
          <div class="mt-2 h-2 rounded-full bg-[var(--color-surface-muted)]" aria-hidden="true">
            <div
              class="h-full rounded-full"
              :class="
                (meter.value ?? 0) >= meter.limit
                  ? 'bg-[var(--color-danger)]'
                  : 'bg-[var(--color-primary)]'
              "
              :style="{ width: `${meter.value ?? 0}%` }"
            />
          </div>
          <p class="mt-2 text-xs text-[var(--color-muted)]">{{ meter.hint }}</p>
        </UiCard>
      </div>

      <UiCard v-if="data.servicos?.length">
        <h3 class="font-bold">Serviços</h3>
        <ul class="mt-3 grid gap-2 sm:grid-cols-2" data-testid="servicos">
          <li v-for="service in data.servicos" :key="service.nome" class="flex gap-2 text-sm">
            <component
              :is="service.noAr ? CircleCheckIcon : CircleXIcon"
              :size="18"
              class="mt-0.5 flex-none"
              :class="service.noAr ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'"
              aria-hidden="true"
            />
            <span
              ><strong>{{ service.nome }}</strong
              ><span class="block text-[var(--color-muted)]">{{
                service.noAr ? 'no ar' : service.detalhe
              }}</span></span
            >
          </li>
        </ul>
      </UiCard>

      <ClientOnly>
        <div v-if="data.verificadoEm" class="grid gap-4 lg:grid-cols-2">
          <UiCard
            ><BarSeries
              title="Processador em 24 horas"
              :bars="cpuBars"
              :max="100"
              :format="asPercent"
          /></UiCard>
          <UiCard
            ><BarSeries
              title="Memória em 24 horas"
              :bars="memoryBars"
              :max="100"
              :format="asPercent"
          /></UiCard>
        </div>
        <UiCard v-if="data.verificadoEm">
          <h3 class="font-bold">Ocorrências</h3>
          <p v-if="!data.ocorrencias?.length" class="mt-3 text-sm text-[var(--color-muted)]">
            Nenhuma até agora.
          </p>
          <ul v-else class="mt-3 divide-y divide-[var(--color-border)]" data-testid="ocorrencias">
            <li
              v-for="(item, index) in data.ocorrencias"
              :key="index"
              class="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
            >
              <span class="min-w-0">
                <strong class="break-words">{{ item.texto }}</strong>
                <span class="block text-[var(--color-muted)]"
                  >{{ formatDateTime(item.inicio ?? '')
                  }}<template v-if="item.fim && item.fim !== item.inicio">
                    até {{ formatDateTime(item.fim) }}</template
                  ></span
                >
              </span>
              <UiBadge :tone="item.fim ? 'neutral' : 'danger'">{{
                item.fim ? 'Encerrada' : 'Acontecendo'
              }}</UiBadge>
            </li>
          </ul>
        </UiCard>
      </ClientOnly>
    </div>
  </div>
</template>
