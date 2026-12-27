<script setup lang="ts">
import type { components } from '../../../../shared/api/generated/schema'
import { formatCurrency } from '~/utils/currency'
import PlanFeatures from './PlanFeatures.vue'

type Plan = components['schemas']['PlanoResponse']
type Offer = components['schemas']['PrecoDaLojaResponse']
const props = defineProps<{
  plan: Plan
  periodo: 'mensal' | 'anual'
  atual: boolean
  habilitado: boolean
  /** Quanto a loja paga hoje no mensal deste plano, com o benefício dela. */
  oferta?: Offer
}>()
defineEmits<{ contratar: [] }>()

const price = computed(() => props.plan.precos?.find((p) => p.periodo === props.periodo))
const monthly = computed(() => props.plan.precos?.find((p) => p.periodo === 'mensal'))
/** No anual o preço é mostrado por mês, para comparar com o mensal. */
const perMonth = computed(() =>
  price.value ? (props.periodo === 'anual' ? price.value.valor! / 12 : price.value.valor!) : 0,
)
const discounted = computed(() =>
  props.periodo === 'mensal' && !props.atual && props.oferta?.beneficio ? props.oferta : undefined,
)
const saving = computed(() => {
  const annual = props.plan.precos?.find((p) => p.periodo === 'anual')
  if (props.periodo !== 'anual' || !annual || !monthly.value) return 0
  return Math.round((1 - annual.valor! / (12 * monthly.value.valor!)) * 100)
})
</script>

<template>
  <UiCard
    class="flex h-full flex-col gap-4"
    :class="atual ? 'ring-2 ring-[var(--color-primary)]' : ''"
    :data-testid="`plano-${plan.id}`"
  >
    <div class="flex items-start justify-between gap-2">
      <div>
        <h3 class="font-[var(--font-display)] text-xl font-bold">{{ plan.nome }}</h3>
        <p v-if="plan.descricao" class="mt-1 text-sm text-[var(--color-muted)]">
          {{ plan.descricao }}
        </p>
      </div>
      <UiBadge v-if="atual" tone="success" class="whitespace-nowrap">Plano atual</UiBadge>
    </div>

    <div v-if="plan.gratuito">
      <p class="text-3xl font-extrabold">Grátis</p>
    </div>
    <div v-else-if="price" data-testid="plano-preco">
      <p class="text-3xl font-extrabold">
        {{ formatCurrency(perMonth)
        }}<span class="text-base font-semibold text-[var(--color-muted)]">/mês</span>
      </p>
      <p v-if="discounted" class="mt-1 text-sm font-semibold" data-testid="plano-oferta">
        <template v-if="discounted.beneficio === 'primeiro_mes'"
          >Primeiro mês por {{ formatCurrency(discounted.valor ?? 0) }}</template
        ><template v-else
          >Esta mensalidade por {{ formatCurrency(discounted.valor ?? 0) }}, pela sua
          indicação</template
        >
      </p>
      <p v-if="periodo === 'anual'" class="text-sm text-[var(--color-muted)]">
        total de {{ formatCurrency(price.valor ?? 0) }} por ano
      </p>
      <UiBadge v-if="saving > 0" tone="success" class="mt-2">Economize {{ saving }}%</UiBadge>
    </div>
    <p v-else class="text-sm font-semibold text-[var(--color-muted)]">
      Não disponível no plano {{ periodo }}.
    </p>

    <PlanFeatures :plan="plan" />

    <div class="mt-auto">
      <UiButton v-if="atual" variant="outline" class="w-full" disabled>Plano atual</UiButton>
      <UiButton v-else-if="plan.gratuito" variant="outline" class="w-full" disabled>
        Incluído em todas as lojas
      </UiButton>
      <UiButton
        v-else
        class="w-full"
        :disabled="!price || !habilitado"
        :data-testid="`contratar-${plan.id}`"
        @click="$emit('contratar')"
      >
        Contratar
      </UiButton>
    </div>
  </UiCard>
</template>
