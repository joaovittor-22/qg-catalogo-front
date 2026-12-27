<script setup lang="ts">
import { PencilIcon, PlusIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import PlanFeatures from '~/features/billing/components/PlanFeatures.vue'
import { formatCurrency } from '~/utils/currency'

type Plan = components['schemas']['PlanoResponse']
definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: 'Planos — Administração da plataforma' })
const {
  data: plans,
  status,
  error,
  refresh,
} = await useFetch<Plan[]>('/api/platform/billing/planos')

const priceOf = (plan: Plan, period: string) =>
  plan.precos?.find((p) => p.periodo === period)?.valor
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Billing"
      title="Planos"
      description="O que cada plano inclui e quanto custa. Todo plano pago pode ser mensal, anual ou os dois."
      ><template #actions
        ><NuxtLink to="/plataforma/planos/novo"
          ><UiButton data-testid="novo-plano"><PlusIcon :size="17" />Novo plano</UiButton></NuxtLink
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar os planos"
      @retry="refresh"
    />
    <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <UiCard
        v-for="plan in plans"
        :key="plan.id"
        class="flex flex-col gap-4"
        :class="plan.ativo ? '' : 'opacity-70'"
        :data-testid="`plano-${plan.id}`"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="font-[var(--font-display)] text-xl font-bold">{{ plan.nome }}</h2>
            <p v-if="plan.descricao" class="mt-1 text-sm text-[var(--color-muted)]">
              {{ plan.descricao }}
            </p>
          </div>
          <div class="flex flex-col items-end gap-1">
            <UiBadge v-if="plan.gratuito">Padrão</UiBadge>
            <UiBadge :tone="plan.ativo ? 'success' : 'neutral'">{{
              plan.ativo ? 'Disponível' : 'Desativado'
            }}</UiBadge>
          </div>
        </div>

        <div v-if="plan.gratuito" class="text-2xl font-extrabold">Grátis</div>
        <dl v-else class="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt class="text-[var(--color-muted)]">Mensal</dt>
            <dd class="text-lg font-extrabold">
              {{ priceOf(plan, 'mensal') ? formatCurrency(priceOf(plan, 'mensal')!) : '—' }}
            </dd>
          </div>
          <div>
            <dt class="text-[var(--color-muted)]">Anual</dt>
            <dd class="text-lg font-extrabold">
              {{ priceOf(plan, 'anual') ? formatCurrency(priceOf(plan, 'anual')!) : '—' }}
            </dd>
          </div>
        </dl>

        <p
          v-if="plan.primeiroMesPercentual || plan.indicacaoDescontoPercentual"
          class="text-sm text-[var(--color-muted)]"
          data-testid="plano-beneficios"
        >
          <template v-if="plan.primeiroMesPercentual"
            >Primeiro mês por {{ plan.primeiroMesPercentual }}% do valor.</template
          >
          <template v-if="plan.indicacaoDescontoPercentual">
            Indicação: mês grátis para a loja nova e {{ plan.indicacaoDescontoPercentual }}% de
            desconto para quem indicou.</template
          >
        </p>

        <PlanFeatures :plan="plan" />

        <div class="mt-auto flex items-center justify-between gap-3">
          <p class="text-sm" data-testid="plano-assinantes">
            <strong>{{ plan.assinantes }}</strong>
            {{ plan.assinantes === 1 ? 'loja' : 'lojas' }}
          </p>
          <NuxtLink :to="`/plataforma/planos/${plan.id}`"
            ><UiButton variant="outline" size="sm"
              ><PencilIcon :size="15" />Editar</UiButton
            ></NuxtLink
          >
        </div>
      </UiCard>
    </div>
  </div>
</template>
