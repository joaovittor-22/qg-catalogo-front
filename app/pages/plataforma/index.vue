<script setup lang="ts">
import {
  ArrowUpRightIcon,
  Building2Icon,
  CreditCardIcon,
  FolderTreeIcon,
  PackageIcon,
  StoreIcon,
  TrendingUpIcon,
  TriangleAlertIcon,
  UsersIcon,
} from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
import { formatCurrency } from '~/utils/currency'
definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: `Administração da plataforma — ${BRAND}` })
// Repassa o cookie da sessão também na montagem no servidor (F5 ou link direto).
const fetchDaRequisicao = useRequestFetch()
const { data, status, error, refresh } = await useAsyncData('platform-overview', async () => {
  const [tenants, products, categories, summary] = await Promise.all([
    fetchDaRequisicao<components['schemas']['TenantResponse'][]>('/api/platform/tenants'),
    fetchDaRequisicao<components['schemas']['CatalogoProdutoResponse'][]>(
      '/api/platform/catalogo/produtos',
    ),
    fetchDaRequisicao<components['schemas']['CatalogoCategoriaResponse'][]>(
      '/api/platform/catalogo/categorias',
    ),
    fetchDaRequisicao<components['schemas']['ResumoPlataformaResponse']>(
      '/api/platform/billing/resumo',
    ),
  ])
  return { tenants, products, categories, summary }
})
const summary = computed(() => data.value?.summary)
// À parte: se só esta falhar, a visão geral continua.
const { data: server } =
  await useFetch<components['schemas']['ServidorResponse']>('/api/platform/servidor')
const serverProblem = computed(() => {
  if (server.value?.situacao === 'VIGIA_PARADO') return 'A verificação do servidor parou.'
  if (server.value?.situacao !== 'PROBLEMA') return undefined
  return server.value.ocorrencias
    ?.filter((item) => !item.fim)
    .map((item) => item.texto)
    .join(' · ')
})
const numbers = computed(() => [
  {
    label: 'Lojas inscritas',
    value: String(summary.value?.totalLojas ?? 0),
    hint: `${summary.value?.lojasAtivas ?? 0} ativas`,
    icon: StoreIcon,
    testid: 'numero-lojas',
  },
  {
    label: 'Usuários lojistas',
    value: String(summary.value?.usuariosLojistas ?? 0),
    hint: 'administradores de loja',
    icon: UsersIcon,
    testid: 'numero-usuarios',
  },
  {
    label: 'Novas lojas',
    value: String(summary.value?.novasLojas30Dias ?? 0),
    hint: 'nos últimos 30 dias',
    icon: TrendingUpIcon,
    testid: 'numero-novas',
  },
  {
    label: 'Receita mensal',
    value: formatCurrency(summary.value?.receitaMensalEstimada ?? 0),
    hint: 'estimada, de assinaturas vigentes',
    icon: CreditCardIcon,
    testid: 'numero-receita',
  },
])
const maxStores = computed(() =>
  Math.max(1, ...(summary.value?.lojasPorPlano ?? []).map((p) => p.lojas ?? 0)),
)
const cards = computed(() => [
  {
    label: 'Lojas',
    value: data.value?.tenants.length ?? 0,
    to: '/plataforma/tenants',
    icon: Building2Icon,
  },
  {
    label: 'Produtos globais',
    value: data.value?.products.length ?? 0,
    to: '/plataforma/catalogo/produtos',
    icon: PackageIcon,
  },
  {
    label: 'Categorias globais',
    value: data.value?.categories.length ?? 0,
    to: '/plataforma/catalogo/categorias',
    icon: FolderTreeIcon,
  },
])
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Operação global"
      title="Administração da plataforma"
      description="Gerencie lojas e o catálogo compartilhado sem misturar o contexto de cada tenant."
    /><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar a plataforma"
      @retry="refresh"
    />
    <template v-else>
      <NuxtLink
        v-if="serverProblem"
        to="/plataforma/servidor"
        class="mb-6 flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-danger),white_88%)] p-3 text-sm font-semibold text-[var(--color-danger)]"
        data-testid="alerta-servidor"
        ><TriangleAlertIcon :size="20" class="flex-none" aria-hidden="true" /><span
          >{{ serverProblem }} <span class="underline">Ver o servidor</span></span
        ></NuxtLink
      >
      <section aria-labelledby="numeros-titulo" class="mb-8">
        <h2 id="numeros-titulo" class="mb-3 font-[var(--font-display)] text-xl font-bold">
          A plataforma em números
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <UiCard v-for="item in numbers" :key="item.label">
            <span
              class="grid size-10 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
              ><component :is="item.icon" :size="20"
            /></span>
            <p class="mt-4 text-sm text-[var(--color-muted)]">{{ item.label }}</p>
            <strong class="font-[var(--font-display)] text-3xl" :data-testid="item.testid">{{
              item.value
            }}</strong>
            <p class="text-xs text-[var(--color-muted)]">{{ item.hint }}</p>
          </UiCard>
        </div>
        <UiCard class="mt-4">
          <div class="flex items-center justify-between gap-3">
            <h3 class="font-bold">Lojas por plano</h3>
            <NuxtLink to="/plataforma/planos" class="text-sm font-bold text-[var(--color-primary)]"
              >Gerenciar planos</NuxtLink
            >
          </div>
          <ul class="mt-4 space-y-3" data-testid="lojas-por-plano">
            <li v-for="plan in summary?.lojasPorPlano" :key="plan.planoId">
              <div class="flex justify-between text-sm">
                <span class="font-semibold">{{ plan.plano }}</span>
                <span
                  ><strong>{{ plan.lojas }}</strong> {{ plan.lojas === 1 ? 'loja' : 'lojas' }}</span
                >
              </div>
              <div
                class="mt-1 h-2 overflow-hidden rounded-full bg-[var(--color-surface-muted)]"
                aria-hidden="true"
              >
                <div
                  class="h-full rounded-full bg-[var(--color-primary)]"
                  :style="{ width: `${((plan.lojas ?? 0) / maxStores) * 100}%` }"
                />
              </div>
            </li>
          </ul>
        </UiCard>
      </section>
      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink v-for="card in cards" :key="card.to" :to="card.to"
          ><UiCard class="h-full transition hover:-translate-y-1 hover:shadow-[var(--shadow-md)]"
            ><span
              class="grid size-11 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
              ><component :is="card.icon"
            /></span>
            <p class="mt-5 text-sm text-[var(--color-muted)]">{{ card.label }}</p>
            <div class="flex items-end justify-between">
              <strong class="font-[var(--font-display)] text-4xl">{{ card.value }}</strong
              ><ArrowUpRightIcon /></div></UiCard
        ></NuxtLink>
      </div>
    </template>
  </div>
</template>
