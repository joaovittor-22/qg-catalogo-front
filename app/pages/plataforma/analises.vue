<script setup lang="ts">
import type { components } from '../../../shared/api/generated/schema'
import BarSeries from '~/features/platform/components/BarSeries.vue'
import RankedList from '~/features/platform/components/RankedList.vue'
import { change, dailyBars, percent } from '~/features/platform/series'
import { formatCurrency } from '~/utils/currency'
import { formatDate } from '~/utils/date'

type Analysis = components['schemas']['AnaliseResponse']
type Totals = components['schemas']['TotaisResponse']

definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: `Análises — ${BRAND}` })

const PERIODS = [
  { label: 'Últimos 7 dias', value: 7 },
  { label: 'Últimos 30 dias', value: 30 },
  { label: 'Últimos 90 dias', value: 90 },
  { label: 'Últimos 12 meses', value: 365 },
]
const ALL_STORES = 0
const days = ref(30)
const store = ref(ALL_STORES)

/** Os dias da API são os de Brasília. */
function daysAgo(count: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(
    Date.now() - count * 86_400_000,
  )
}
const query = computed(() => ({
  de: daysAgo(days.value - 1),
  ate: daysAgo(0),
  loja: store.value || undefined,
}))
const { data, status, error, refresh } = await useFetch<Analysis>('/api/platform/analises', {
  query,
})
const { data: origins } = await useFetch<components['schemas']['OrigensResponse']>(
  '/api/platform/analises/origens',
  { query: computed(() => ({ de: query.value.de, ate: query.value.ate })) },
)
const { data: tenants } =
  await useFetch<components['schemas']['TenantResponse'][]>('/api/platform/tenants')
const stores = computed(() => [
  { label: 'Todas as lojas', value: ALL_STORES },
  ...(tenants.value ?? []).map(({ id, nome }) => ({ label: nome ?? '', value: id ?? 0 })),
])

const totals = computed<Totals>(() => data.value?.totais ?? {})
const previous = computed<Totals>(() => data.value?.periodoAnterior ?? {})
const ticket = ({ valorPedidos = 0, pedidosValidos = 0 }: Totals) =>
  pedidosValidos ? valorPedidos / pedidosValidos : 0
const count = (value = 0) => value.toLocaleString('pt-BR')

/** Visitas e buscas só se comparam se o período anterior já era contado desde o primeiro dia. */
const usageChange = (current?: number, before?: number) => {
  const { de = '', ate = '', contandoDesde } = data.value ?? {}
  const length = Date.parse(ate) - Date.parse(de) + 86_400_000
  return contandoDesde && Date.parse(contandoDesde) <= Date.parse(de) - length
    ? change(current, before)
    : undefined
}

const cards = computed(() => [
  {
    label: 'Visitantes',
    value: count(totals.value.visitantes),
    change: usageChange(totals.value.visitantes, previous.value.visitantes),
    hint: `${count(totals.value.visitas)} visitas`,
    testid: 'analise-visitantes',
  },
  {
    label: 'Buscas sem resultado',
    value: count(totals.value.buscasSemResultado),
    change: usageChange(totals.value.buscasSemResultado, previous.value.buscasSemResultado),
    hint: `${percent(totals.value.buscasSemResultado, totals.value.buscas)} de ${count(totals.value.buscas)} buscas`,
    testid: 'analise-sem-resultado',
  },
  {
    label: 'Pedidos',
    value: count(totals.value.pedidos),
    change: change(totals.value.pedidos, previous.value.pedidos),
    hint: `${count((totals.value.pedidos ?? 0) - (totals.value.pedidosValidos ?? 0))} cancelados ou expirados`,
    testid: 'analise-pedidos',
  },
  {
    label: 'Valor dos pedidos',
    value: formatCurrency(totals.value.valorPedidos ?? 0),
    change: change(totals.value.valorPedidos, previous.value.valorPedidos),
    hint: `${formatCurrency(ticket(totals.value))} por pedido`,
    testid: 'analise-valor',
  },
])
const funnel = computed(() => {
  const { visitantes = 0, visitantesComCarrinho = 0, visitantesComPedido = 0 } = totals.value
  return [
    { label: 'Visitaram a loja', value: visitantes },
    { label: 'Puseram algo no carrinho', value: visitantesComCarrinho },
    { label: 'Fizeram um pedido', value: visitantesComPedido },
  ]
})
const visitorBars = computed(() =>
  dailyBars(
    (data.value?.porDia ?? []).map((day) => ({ dia: day.dia, value: day.visitantes ?? 0 })),
  ),
)
const orderBars = computed(() =>
  dailyBars((data.value?.porDia ?? []).map((day) => ({ dia: day.dia, value: day.pedidos ?? 0 }))),
)

const DEVICES: Record<string, string> = {
  celular: 'Celular',
  computador: 'Computador',
  tablet: 'Tablet',
}
const ORIGINS: Record<
  NonNullable<components['schemas']['OrigemContadaResponse']['origem']>,
  string
> = {
  GOOGLE_ADS: 'Anúncio no Google',
  GOOGLE: 'Busca do Google',
  META_ADS: 'Anúncio no Instagram ou Facebook',
  INSTAGRAM: 'Instagram',
  FACEBOOK: 'Facebook',
  TIKTOK: 'TikTok',
  YOUTUBE: 'YouTube',
  WHATSAPP: 'WhatsApp',
  BLOG: 'Blog',
  LOJA: 'Página de uma loja',
  INDICACAO: 'Cupom de indicação',
  OUTRO_ANUNCIO: 'Outro anúncio',
  OUTRO: 'Outro site',
  DIRETO: 'Direto ou não identificado',
}
type Count = components['schemas']['ContagemResponse']
const ranked = (items: Count[] | undefined, names: Record<string, string> = {}) =>
  (items ?? []).map(({ nome = '', total = 0 }) => ({ name: names[nome] ?? nome, total }))
const rankedProducts = (items?: components['schemas']['ProdutoContadoResponse'][]) =>
  (items ?? []).map(({ nome = '', loja, total = 0 }) => ({
    name: nome,
    detail: store.value ? undefined : loja,
    total,
  }))
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Administração da plataforma"
      title="Análises"
      description="Como as lojas são usadas. Contamos só totais por dia, sem guardar IP nem nada que identifique a pessoa."
    />
    <div class="mb-6 grid gap-3 sm:max-w-xl sm:grid-cols-2">
      <label class="text-sm font-bold"
        >Período<UiSelect v-model="days" class="mt-1 font-normal" :options="PERIODS"
      /></label>
      <label class="text-sm font-bold"
        >Loja<UiSelect v-model="store" class="mt-1 font-normal" :options="stores"
      /></label>
    </div>
    <AdminListSkeleton v-if="status === 'pending' && !data" />
    <ErrorState v-else-if="error" title="Não foi possível carregar as análises" @retry="refresh" />
    <div v-else-if="data" class="space-y-4" :aria-busy="status === 'pending'">
      <p
        v-if="!data.contandoDesde || data.contandoDesde > data.de!"
        class="rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm"
        data-testid="contando-desde"
      >
        <template v-if="data.contandoDesde"
          >Visitas, buscas e carrinhos são contados desde
          {{ formatDate(data.contandoDesde) }}.</template
        ><template v-else>As visitas começam a contar no próximo acesso a uma loja.</template>
        Os pedidos têm o histórico completo.
      </p>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UiCard v-for="card in cards" :key="card.label">
          <p class="text-sm text-[var(--color-muted)]">{{ card.label }}</p>
          <strong class="font-[var(--font-display)] text-3xl" :data-testid="card.testid">{{
            card.value
          }}</strong>
          <p class="text-xs text-[var(--color-muted)]">
            {{ card.hint
            }}<template v-if="card.change"> · {{ card.change }} sobre o período anterior</template>
          </p>
        </UiCard>
      </div>
      <div class="grid gap-4 lg:grid-cols-2">
        <UiCard><BarSeries title="Visitantes" :bars="visitorBars" /></UiCard>
        <UiCard><BarSeries title="Pedidos" :bars="orderBars" /></UiCard>
      </div>
      <UiCard>
        <h3 class="font-bold">Da visita ao pedido</h3>
        <p class="text-sm text-[var(--color-muted)]">
          Cada pessoa conta uma vez por dia, em cada etapa.
        </p>
        <ol class="mt-3 space-y-3" data-testid="funil">
          <li v-for="step in funnel" :key="step.label">
            <div class="flex justify-between gap-3 text-sm">
              <span>{{ step.label }}</span>
              <span class="tabular-nums"
                ><strong>{{ count(step.value) }}</strong> ·
                {{ percent(step.value, funnel[0]?.value) }}</span
              >
            </div>
            <div class="mt-1 h-2 rounded-full bg-[var(--color-surface-muted)]" aria-hidden="true">
              <div
                class="h-full rounded-full bg-[var(--color-primary)]"
                :style="{ width: `${(step.value / (funnel[0]?.value || 1)) * 100}%` }"
              />
            </div>
          </li>
        </ol>
      </UiCard>
      <div class="grid gap-4 lg:grid-cols-2">
        <RankedList
          title="Buscaram e não acharam"
          hint="Os produtos que vale a pena cadastrar primeiro."
          empty="Nenhuma busca ficou sem resultado."
          :items="ranked(data.buscasSemResultado)"
          data-testid="lista-sem-resultado"
        />
        <RankedList
          title="Mais buscados"
          empty="Nenhuma busca no período."
          :items="ranked(data.buscas)"
        />
        <RankedList
          title="Produtos mais abertos"
          empty="Nenhum produto aberto no período."
          :items="rankedProducts(data.maisVistos)"
        />
        <RankedList
          title="Mais postos no carrinho"
          empty="Nada foi posto no carrinho no período."
          :items="rankedProducts(data.maisAdicionados)"
          data-testid="lista-carrinho"
        />
        <RankedList
          title="Visitantes por estado"
          hint="Estimado pela internet de quem acessa."
          empty="Nenhuma visita no período."
          :items="ranked(data.porEstado, { '??': 'Não identificado' })"
        />
        <RankedList
          title="Visitantes por aparelho"
          empty="Nenhuma visita no período."
          :items="ranked(data.porAparelho, DEVICES)"
        />
      </div>
      <template v-if="!store && origins">
        <UiCard data-testid="origens">
          <h3 class="font-bold">De onde vêm as lojas novas</h3>
          <p class="text-sm text-[var(--color-muted)]">
            Visitas às páginas de venda e lojas criadas, pela primeira origem de cada pessoa. Serve
            para saber qual anúncio ou artigo traz cadastro.
          </p>
          <p v-if="!origins.origens?.length" class="mt-4 text-sm text-[var(--color-muted)]">
            Nenhuma visita às páginas de venda no período.
          </p>
          <div v-else class="mt-3 overflow-x-auto">
            <table class="w-full text-sm tabular-nums">
              <thead class="text-left text-[var(--color-muted)]">
                <tr>
                  <th scope="col" class="py-2 font-semibold">Origem</th>
                  <th scope="col" class="py-2 text-right font-semibold">Visitas</th>
                  <th scope="col" class="py-2 text-right font-semibold">Lojas criadas</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in origins.origens"
                  :key="row.origem"
                  class="border-t border-[var(--color-border)]"
                >
                  <th scope="row" class="py-2 pr-3 text-left font-semibold">
                    {{ row.origem && ORIGINS[row.origem] }}
                  </th>
                  <td class="py-2 text-right">{{ count(row.visitas) }}</td>
                  <td class="py-2 pl-3 text-right">{{ count(row.cadastros) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </UiCard>
        <div class="grid gap-4 lg:grid-cols-2">
          <RankedList
            title="Campanhas que trouxeram lojas"
            hint="O nome que vai no link do anúncio (utm_campaign)."
            empty="Nenhuma loja criada por campanha no período."
            :items="ranked(origins.campanhas)"
          />
          <RankedList
            title="Páginas que trouxeram lojas"
            hint="A primeira página que a pessoa abriu."
            empty="Nenhuma loja criada no período."
            :items="ranked(origins.paginas)"
          />
        </div>
      </template>
      <UiCard v-if="!store">
        <h3 class="font-bold">Por loja</h3>
        <div class="mt-3 overflow-x-auto">
          <table class="w-full text-sm tabular-nums">
            <thead class="text-left text-[var(--color-muted)]">
              <tr>
                <th scope="col" class="py-2 font-semibold">Loja</th>
                <th scope="col" class="py-2 text-right font-semibold">Visitantes</th>
                <th scope="col" class="py-2 text-right font-semibold">Pedidos</th>
                <th scope="col" class="py-2 text-right font-semibold">Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in data.porLoja"
                :key="row.id"
                class="border-t border-[var(--color-border)]"
              >
                <th scope="row" class="py-2 pr-3 text-left font-semibold">{{ row.nome }}</th>
                <td class="py-2 text-right">{{ count(row.visitantes) }}</td>
                <td class="py-2 text-right">{{ count(row.pedidos) }}</td>
                <td class="py-2 pl-3 text-right">{{ formatCurrency(row.valorPedidos ?? 0) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </UiCard>
      <p class="text-xs text-[var(--color-muted)]">
        O valor soma os pedidos que não foram cancelados nem expiraram, com frete. Em loja pública,
        os preços são de referência.
      </p>
    </div>
  </div>
</template>
