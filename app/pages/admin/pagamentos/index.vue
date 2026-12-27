<script setup lang="ts">
import { AlertCircleIcon, BarcodeIcon, CreditCardIcon, QrCodeIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import PlanCard from '~/features/billing/components/PlanCard.vue'
import ReferralCard from '~/features/billing/components/ReferralCard.vue'
import PlanFeatures from '~/features/billing/components/PlanFeatures.vue'
import RenewalSettings, {
  type RenewalForm,
} from '~/features/billing/components/RenewalSettings.vue'
import { errorMessage } from '~/features/billing/utils/errors'
import UsageMeter from '~/features/billing/components/UsageMeter.vue'
import { formatCurrency } from '~/utils/currency'
import { formatDate } from '~/utils/date'

type Plan = components['schemas']['PlanoResponse']
type Subscription = components['schemas']['AssinaturaResponse']
type Charge = components['schemas']['CobrancaResponse']
type Renewal = components['schemas']['RenewalResponse']
type Referral = components['schemas']['IndicacaoResponse']

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
useHead({ title: `Pagamentos — ${BRAND}` })

const {
  data: subscription,
  status,
  error,
  refresh,
} = await useFetch<Subscription>('/api/admin/billing/assinatura')
const { data: plans } = await useFetch<Plan[]>('/api/admin/billing/planos')
const { data: history } = await useFetch<Charge[]>('/api/admin/billing/cobrancas')
// 204 enquanto a loja nunca contratou: o cartão aparece com o plano pago.
const { data: renewal, refresh: refreshRenewal } = await useFetch<Renewal | null>(
  '/api/admin/billing/renovacao',
)
// 204 na loja pública e quando nenhum plano aceita indicação.
const { data: referral } = await useFetch<Referral | null>('/api/admin/billing/indicacao')
const offerOf = (plan?: Plan) =>
  subscription.value?.mensalidades?.find((m) => m.planoId === plan?.id)
const showRenewal = computed(
  () => enabled.value && Boolean(renewal.value || subscription.value?.vigenteAte),
)
const savingRenewal = ref(false)
const renewalMessage = ref<{ tone: 'success' | 'danger'; text: string }>()

async function saveRenewal(body: RenewalForm) {
  savingRenewal.value = true
  renewalMessage.value = undefined
  try {
    await $fetch('/api/admin/billing/renovacao', { method: 'PUT', body })
    renewalMessage.value = { tone: 'success', text: 'Renovação salva.' }
    await refreshRenewal()
  } catch (failure) {
    renewalMessage.value = {
      tone: 'danger',
      text: errorMessage(failure, 'Não foi possível salvar a renovação. Revise os dados.'),
    }
  } finally {
    savingRenewal.value = false
  }
}

const period = ref<'mensal' | 'anual'>('mensal')
const current = computed(() => subscription.value?.plano)
const enabled = computed(() => subscription.value?.pagamentosHabilitados === true)
const hasAnnual = computed(() =>
  plans.value?.some((p) => p.precos?.some((x) => x.periodo === 'anual')),
)

const methodLabel: Record<string, string> = { pix: 'Pix', boleto: 'Boleto', cartao: 'Cartão' }
const methodIcon: Record<string, typeof QrCodeIcon> = {
  pix: QrCodeIcon,
  boleto: BarcodeIcon,
  cartao: CreditCardIcon,
}
const statusLabel: Record<string, string> = {
  paga: 'Paga',
  pendente: 'Aguardando',
  recusada: 'Recusada',
  expirada: 'Expirada',
  cancelada: 'Cancelada',
}
const statusTone = (status?: string) =>
  status === 'paga' ? 'success' : status === 'pendente' ? 'warning' : 'neutral'

function subscribe(plan: Plan) {
  return navigateTo({
    path: '/admin/pagamentos/assinar',
    query: { plano: plan.id, periodo: period.value },
  })
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Plano e assinatura"
      title="Pagamentos"
      description="Veja seu plano, quanto da franquia já usou e contrate um plano maior quando precisar."
    /><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error || !subscription"
      title="Não foi possível carregar seu plano"
      @retry="refresh"
    />
    <div v-else class="space-y-8">
      <div
        v-if="!enabled"
        role="status"
        class="flex gap-3 rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)] p-4 text-sm"
        data-testid="contratacao-indisponivel"
      >
        <AlertCircleIcon :size="18" class="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          A contratação de planos ainda não está disponível. Seu plano atual continua funcionando
          normalmente.
        </p>
      </div>

      <UiCard
        v-if="subscription.pendente"
        class="flex flex-wrap items-center justify-between gap-3 border-[var(--color-warning)]"
        data-testid="pagamento-pendente"
      >
        <div>
          <p class="font-bold">
            {{ methodLabel[subscription.pendente.metodo ?? ''] }} aguardando pagamento
          </p>
          <p class="text-sm text-[var(--color-muted)]">
            Plano {{ subscription.pendente.plano }} ·
            {{ formatCurrency(subscription.pendente.valor ?? 0) }}
          </p>
        </div>
        <NuxtLink
          :to="{ path: '/admin/pagamentos/assinar', query: { cobranca: subscription.pendente.id } }"
          ><UiButton variant="secondary">Ver pagamento</UiButton></NuxtLink
        >
      </UiCard>

      <section aria-labelledby="seu-plano">
        <h2 id="seu-plano" class="mb-3 font-[var(--font-display)] text-xl font-bold">Seu plano</h2>
        <UiCard class="grid gap-6 md:grid-cols-2" data-testid="seu-plano">
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <strong class="font-[var(--font-display)] text-2xl" data-testid="plano-atual-nome">{{
                current?.nome
              }}</strong>
              <UiBadge tone="success">Ativo</UiBadge>
            </div>
            <p
              v-if="subscription.vigenteAte && subscription.beneficio === 'mes_gratis'"
              class="text-sm text-[var(--color-muted)]"
              data-testid="mes-gratis"
            >
              Primeiro mês grátis pela indicação, até
              <strong>{{ formatDate(subscription.vigenteAte) }}</strong
              >. Depois, {{ formatCurrency(subscription.valorCheio ?? 0) }} por mês. Nada é cobrado
              sem você pagar: se não continuar, a loja volta ao plano grátis.
            </p>
            <p v-else-if="subscription.vigenteAte" class="text-sm text-[var(--color-muted)]">
              {{ formatCurrency(subscription.valor ?? 0) }} /
              {{ subscription.periodo === 'anual' ? 'ano' : 'mês' }} · válido até
              <strong>{{ formatDate(subscription.vigenteAte) }}</strong>
              <template v-if="subscription.beneficio">
                · preço cheio de {{ formatCurrency(subscription.valorCheio ?? 0) }}
              </template>
            </p>
            <p v-else class="text-sm text-[var(--color-muted)]">Sem custo, sem prazo.</p>
            <PlanFeatures v-if="current" :plan="current" />
          </div>
          <div class="self-center">
            <UsageMeter
              :usados="subscription.uso?.pedidosNoMes ?? 0"
              :limite="subscription.uso?.limitePedidosMes"
            />
          </div>
        </UiCard>
      </section>

      <section v-if="showRenewal" aria-labelledby="renovacao-titulo">
        <h2 id="renovacao-titulo" class="mb-3 font-[var(--font-display)] text-xl font-bold">
          Renovação
        </h2>
        <RenewalSettings
          :renewal="renewal"
          :saving="savingRenewal"
          :message="renewalMessage"
          @save="saveRenewal"
        />
      </section>

      <section aria-labelledby="planos-titulo">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="planos-titulo" class="font-[var(--font-display)] text-xl font-bold">
            Escolha um plano
          </h2>
          <div
            v-if="hasAnnual"
            role="radiogroup"
            aria-label="Período da assinatura"
            class="flex gap-1 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-1"
          >
            <button
              v-for="option in ['mensal', 'anual'] as const"
              :key="option"
              type="button"
              role="radio"
              :aria-checked="period === option"
              :data-testid="`periodo-${option}`"
              class="min-h-11 rounded-[var(--radius-sm)] px-5 text-sm font-semibold"
              :class="
                period === option ? 'bg-[var(--color-surface)] shadow-[var(--shadow-sm)]' : ''
              "
              @click="period = option"
            >
              {{ option === 'mensal' ? 'Mensal' : 'Anual' }}
            </button>
          </div>
        </div>
        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <PlanCard
            v-for="plan in plans"
            :key="plan.id"
            :plan="plan"
            :periodo="period"
            :atual="plan.id === current?.id"
            :habilitado="enabled"
            :oferta="offerOf(plan)"
            @contratar="subscribe(plan)"
          />
        </div>
      </section>

      <ReferralCard v-if="referral" :referral="referral" />

      <section v-if="history?.length" aria-labelledby="historico-titulo">
        <h2 id="historico-titulo" class="mb-3 font-[var(--font-display)] text-xl font-bold">
          Histórico de pagamentos
        </h2>
        <UiCard class="divide-y divide-[var(--color-border)] p-0" data-testid="historico">
          <div
            v-for="charge in history"
            :key="charge.id"
            class="flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div class="flex items-center gap-3">
              <span
                class="grid size-10 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
                ><component :is="methodIcon[charge.metodo ?? 'pix']" :size="18"
              /></span>
              <div>
                <p class="font-bold">{{ charge.plano }} · {{ charge.periodo }}</p>
                <p class="text-xs text-[var(--color-muted)]">
                  {{ methodLabel[charge.metodo ?? ''] }}
                  <template v-if="charge.cartaoFinal"> final {{ charge.cartaoFinal }}</template>
                  · {{ formatDate(charge.criadaEm ?? '') }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <strong>{{ formatCurrency(charge.valor ?? 0) }}</strong>
              <UiBadge :tone="statusTone(charge.status)">{{
                statusLabel[charge.status ?? ''] ?? charge.status
              }}</UiBadge>
            </div>
          </div>
        </UiCard>
      </section>
    </div>
  </div>
</template>
