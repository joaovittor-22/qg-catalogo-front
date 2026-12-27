<script setup lang="ts">
import BarSeries from '~/features/platform/components/BarSeries.vue'
import { dailyBars, percent } from '~/features/platform/series'
import { formatCurrency } from '~/utils/currency'
import type { SalesResult } from '../purchasing'

const PERIODS = [
  { label: 'Últimos 7 dias', value: 7 },
  { label: 'Últimos 30 dias', value: 30 },
  { label: 'Últimos 90 dias', value: 90 },
  { label: 'Último ano', value: 365 },
]
const days = ref(30)
const { data, status, error, refresh } = await useFetch<SalesResult>(
  '/api/admin/compras/resultado',
  { query: { dias: days } },
)
const uncovered = computed(() => (data.value?.produtosSemCusto ?? 0) > 0)
const cards = computed(() => [
  {
    label: 'Vendas concluídas',
    value: formatCurrency(data.value?.receita ?? 0),
    hint: `${(data.value?.pedidos ?? 0).toLocaleString('pt-BR')} ${data.value?.pedidos === 1 ? 'pedido' : 'pedidos'}, sem o frete`,
  },
  {
    label: 'Custo dos produtos',
    value: formatCurrency(data.value?.custo ?? 0),
    hint: 'pelo preço de compra do dia da venda',
  },
  {
    label: 'Lucro bruto estimado',
    value: formatCurrency(data.value?.lucro ?? 0),
    hint: `${percent(data.value?.lucro, data.value?.receitaComCusto)} de margem`,
  },
])
const bars = computed(() =>
  dailyBars((data.value?.porDia ?? []).map((day) => ({ dia: day.dia, value: day.receita ?? 0 }))),
)
const top = computed(() => data.value?.maisVendidos ?? [])
const biggest = computed(() => top.value[0]?.quantidade || 1)
const amount = (value = 0) => value.toLocaleString('pt-BR', { maximumFractionDigits: 3 })
</script>

<template>
  <section aria-labelledby="resultado-titulo" data-testid="resultado">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <h2 id="resultado-titulo" class="font-[var(--font-display)] text-2xl font-bold">
        Vendas e lucro
      </h2>
      <label class="w-full text-sm font-bold sm:w-56"
        >Período<UiSelect v-model="days" class="mt-1 font-normal" :options="PERIODS"
      /></label>
    </div>
    <AdminListSkeleton v-if="status === 'pending' && !data" class="mt-4" />
    <ErrorState
      v-else-if="error"
      class="mt-4"
      title="Não foi possível calcular o resultado"
      @retry="refresh"
    />
    <div v-else-if="data" class="mt-4 space-y-4" :aria-busy="status === 'pending'">
      <div class="grid gap-3 sm:grid-cols-3">
        <UiCard v-for="card in cards" :key="card.label">
          <p class="text-sm text-[var(--color-muted)]">{{ card.label }}</p>
          <p class="mt-1 font-[var(--font-display)] text-2xl font-extrabold tabular-nums">
            {{ card.value }}
          </p>
          <p class="mt-1 text-xs text-[var(--color-muted)]">{{ card.hint }}</p>
        </UiCard>
      </div>
      <p
        v-if="uncovered"
        class="rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm"
        data-testid="sem-custo"
      >
        O lucro cobre {{ percent(data.receitaComCusto, data.receita) }} das vendas:
        <strong
          >{{ data.produtosSemCusto }}
          {{ data.produtosSemCusto === 1 ? 'produto vendido' : 'produtos vendidos' }}</strong
        >
        ainda sem preço de compra. Informe em Produtos, na parte “Compra”.
      </p>
      <div class="grid items-start gap-4 lg:grid-cols-2">
        <UiCard><BarSeries title="Vendas por dia" :bars="bars" :format="formatCurrency" /></UiCard>
        <UiCard>
          <h3 class="font-bold">Produtos que mais saem</h3>
          <p v-if="!top.length" class="mt-4 text-sm text-[var(--color-muted)]">
            Nenhum pedido concluído no período.
          </p>
          <ol v-else class="mt-3 space-y-3" data-testid="mais-vendidos">
            <li v-for="item in top" :key="`${item.produtoId}-${item.nome}`">
              <div class="flex justify-between gap-3 text-sm">
                <span class="min-w-0 break-words">{{ item.nome }}</span>
                <strong class="flex-none tabular-nums"
                  >{{ amount(item.quantidade) }} {{ item.medida }}</strong
                >
              </div>
              <div
                class="mt-1 h-1.5 rounded-full bg-[var(--color-surface-muted)]"
                aria-hidden="true"
              >
                <div
                  class="h-full rounded-full bg-[var(--color-primary)]"
                  :style="{ width: `${((item.quantidade ?? 0) / biggest) * 100}%` }"
                />
              </div>
              <p class="mt-1 text-xs tabular-nums text-[var(--color-muted)]">
                {{ formatCurrency(item.receita ?? 0) }} em vendas ·
                <template v-if="item.lucro !== undefined"
                  >{{ formatCurrency(item.lucro) }} de lucro</template
                ><template v-else>sem preço de compra</template>
              </p>
            </li>
          </ol>
        </UiCard>
      </div>
      <p class="text-xs text-[var(--color-muted)]">
        Estimativa: vendas menos o preço de compra. Não desconta impostos, taxas, salários nem
        perdas.
      </p>
    </div>
  </section>
</template>
