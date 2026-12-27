<script setup lang="ts">
import { ArrowLeftIcon, CircleCheckBigIcon, ShieldCheckIcon, TriangleAlertIcon } from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import type { components } from '../../../../shared/api/generated/schema'
import BoletoPayment from '~/features/billing/components/BoletoPayment.vue'
import CardBrandBadge from '~/features/billing/components/CardBrandBadge.vue'
import CardFields from '~/features/billing/components/CardFields.vue'
import PaymentMethodPicker from '~/features/billing/components/PaymentMethodPicker.vue'
import PixPayment from '~/features/billing/components/PixPayment.vue'
import {
  checkoutSchema,
  emptyCheckoutForm,
  formToContractRequest,
  type CheckoutForm,
} from '~/features/billing/schemas'
import { brandLabel, type CardBrand } from '~/features/billing/utils/card'
import { errorMessage } from '~/features/billing/utils/errors'
import { formatCurrency } from '~/utils/currency'
import { formatDate } from '~/utils/date'

type Plan = components['schemas']['PlanoResponse']
type Subscription = components['schemas']['AssinaturaResponse']
type Charge = components['schemas']['CobrancaResponse']

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
useHead({ title: `Contratar plano — ${BRAND}` })

const route = useRoute()
const planId = Number(route.query.plano)
const queryPeriod: 'mensal' | 'anual' = route.query.periodo === 'anual' ? 'anual' : 'mensal'
const resumeId = Number(route.query.cobranca) || undefined
const base = '/api/admin/billing'

const { data: plans } = await useFetch<Plan[]>(`${base}/planos`)
const { data: subscription, refresh: refreshSubscription } = await useFetch<Subscription>(
  `${base}/assinatura`,
)
const charge = ref<Charge | null>(null)
if (resumeId) charge.value = await $fetch<Charge>(`${base}/cobrancas/${resumeId}`).catch(() => null)

// Ao retomar um pagamento pendente (?cobranca=), plano e período vêm da própria
// cobrança — e continuam valendo depois que ela é cancelada, para escolher outra forma.
const planName = ref(charge.value?.plano)
const period = ref<'mensal' | 'anual'>(
  charge.value?.periodo === 'anual' || charge.value?.periodo === 'mensal'
    ? charge.value.periodo
    : queryPeriod,
)
watch(charge, (current) => {
  if (current?.plano) planName.value = current.plano
  if (current?.periodo === 'anual' || current?.periodo === 'mensal') period.value = current.periodo
})
const plan = computed(
  () =>
    plans.value?.find((p) => p.id === planId) ??
    plans.value?.find((p) => p.nome === planName.value),
)
const fullPrice = computed(
  () => plan.value?.precos?.find((p) => p.periodo === period.value)?.valor ?? 0,
)
const offer = computed(() =>
  period.value === 'mensal'
    ? subscription.value?.mensalidades?.find((m) => m.planoId === plan.value?.id)
    : undefined,
)
/** Com o pagamento gerado vale o valor dele: depois de pago, o preço da próxima já é outro. */
const price = computed(() => charge.value?.valor ?? offer.value?.valor ?? fullPrice.value)
const discountLabel = computed(() =>
  offer.value?.beneficio === 'primeiro_mes' ? 'Promoção do primeiro mês' : 'Desconto por indicação',
)
const showDiscount = computed(() => !charge.value && Boolean(offer.value?.beneficio))
const maxInstallments = computed(() => subscription.value?.maxParcelas ?? 12)
const installable = computed(() => period.value === 'anual')

const { errors, defineField, handleSubmit, resetField, isSubmitting } = useForm<CheckoutForm>({
  validationSchema: toTypedSchema(checkoutSchema),
  initialValues: emptyCheckoutForm(),
})
const [metodo] = defineField('metodo')
const [pagadorNome] = defineField('pagadorNome')
const [documento] = defineField('documento')
const [email] = defineField('email')
const [cartaoNumero] = defineField('cartaoNumero')
const [titular] = defineField('titular')
const [validade] = defineField('validade')
const [cvv] = defineField('cvv')
const [parcelas] = defineField('parcelas')

/** Cada parcela tem de ser de pelo menos R$ 5,00; no mensal é sempre à vista. */
const installmentOptions = computed(() => {
  const options = [{ label: `À vista · ${formatCurrency(price.value)}`, value: 1 }]
  if (!installable.value) return options
  for (let n = 2; n <= maxInstallments.value; n++) {
    if (price.value / n < 5) break
    options.push({ label: `${n}x de ${formatCurrency(price.value / n)} sem juros`, value: n })
  }
  return options
})

const sending = ref(false)
const message = ref('')
const submitLabel = computed(() =>
  metodo.value === 'pix'
    ? 'Gerar Pix'
    : metodo.value === 'boleto'
      ? 'Gerar boleto'
      : `Pagar ${formatCurrency(price.value)}`,
)

const submit = handleSubmit(async (form) => {
  // Duplo clique: a segunda chamada não pode abrir outra cobrança.
  if (!plan.value || sending.value) return
  sending.value = true
  message.value = ''
  try {
    charge.value = await $fetch<Charge>(`${base}/assinatura/contratar`, {
      method: 'POST',
      body: formToContractRequest(plan.value.id!, period.value, form),
    })
    // Os dados do cartão não ficam na tela depois de enviados.
    for (const field of ['cartaoNumero', 'titular', 'validade', 'cvv'] as const) resetField(field)
    await refreshSubscription()
  } catch (error) {
    message.value = errorMessage(error, 'Não foi possível concluir o pagamento. Tente novamente.')
  } finally {
    sending.value = false
  }
})

/** Pix e boleto: a tela confere o pagamento sozinha, sem o lojista recarregar. */
useIntervalFn(async () => {
  if (charge.value?.status !== 'pendente') return
  try {
    charge.value = await $fetch<Charge>(`${base}/cobrancas/${charge.value.id}`)
  } catch {
    // Falha de rede: tenta de novo no próximo ciclo.
  }
}, 4000)

const view = computed(() => charge.value?.status ?? 'form')
const showSimulation = computed(
  () => subscription.value?.pagamentoSimulado === true && charge.value?.status === 'pendente',
)

async function simulatePayment() {
  if (!charge.value) return
  charge.value = await $fetch<Charge>(`${base}/cobrancas/${charge.value.id}/simular-pagamento`, {
    method: 'POST',
  })
}

async function chooseAnotherMethod() {
  await $fetch(`${base}/assinatura/pendente`, { method: 'DELETE' }).catch(() => undefined)
  charge.value = null
  message.value = ''
  await refreshSubscription()
}

const brandOfCharge = computed(() => (charge.value?.cartaoBandeira ?? 'unknown') as CardBrand)
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Pagamentos"
      :title="plan ? `Contratar o plano ${plan.nome}` : 'Contratar plano'"
      description="Escolha como pagar. O plano passa a valer assim que o pagamento é confirmado."
      ><template #actions
        ><NuxtLink to="/admin/pagamentos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    >

    <ErrorState
      v-if="!plan"
      title="Plano não encontrado"
      description="Volte e escolha o plano de novo."
    />

    <div v-else class="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div class="space-y-5">
        <!-- Pagamento aprovado -->
        <UiCard
          v-if="view === 'paga'"
          class="space-y-4 text-center"
          data-testid="pagamento-aprovado"
        >
          <CircleCheckBigIcon
            :size="48"
            class="mx-auto text-[var(--color-success)]"
            aria-hidden="true"
          />
          <h2 class="font-[var(--font-display)] text-2xl font-bold">Pagamento confirmado!</h2>
          <p>
            O plano <strong>{{ charge?.plano }}</strong> já está ativo na sua loja.
          </p>
          <p
            v-if="charge?.cartaoFinal"
            class="flex items-center justify-center gap-2 text-sm text-[var(--color-muted)]"
          >
            <CardBrandBadge :brand="brandOfCharge" size="sm" />
            {{ brandLabel[brandOfCharge] }} final {{ charge.cartaoFinal }}
            <template v-if="(charge.parcelas ?? 1) > 1">
              · {{ charge.parcelas }}x de {{ formatCurrency(charge.valorParcela ?? 0) }}
            </template>
          </p>
          <NuxtLink to="/admin/pagamentos"
            ><UiButton class="w-full sm:w-auto">Ver meu plano</UiButton></NuxtLink
          >
        </UiCard>

        <!-- Cartão recusado -->
        <UiCard v-else-if="view === 'recusada'" class="space-y-4" data-testid="pagamento-recusado">
          <div class="flex items-start gap-3">
            <TriangleAlertIcon
              :size="24"
              class="shrink-0 text-[var(--color-danger)]"
              aria-hidden="true"
            />
            <div>
              <h2 class="font-[var(--font-display)] text-xl font-bold">Pagamento não aprovado</h2>
              <p class="mt-1 text-sm">
                {{ charge?.motivoRecusa ?? 'O pagamento foi recusado.' }}
              </p>
            </div>
          </div>
          <UiButton class="w-full sm:w-auto" @click="chooseAnotherMethod">Tentar de novo</UiButton>
        </UiCard>

        <!-- Pix ou boleto vencido, ou cancelado -->
        <UiCard
          v-else-if="view === 'expirada' || view === 'cancelada'"
          class="space-y-4"
          data-testid="pagamento-expirado"
        >
          <h2 class="font-[var(--font-display)] text-xl font-bold">
            {{ view === 'expirada' ? 'O prazo para pagar acabou' : 'Este pagamento foi cancelado' }}
          </h2>
          <p class="text-sm text-[var(--color-muted)]">
            Nenhum valor foi debitado. Gere um novo pagamento para contratar o plano.
          </p>
          <UiButton class="w-full sm:w-auto" @click="chooseAnotherMethod"
            >Gerar novo pagamento</UiButton
          >
        </UiCard>

        <!-- Pix e boleto: aguardando -->
        <UiCard v-else-if="view === 'pendente' && charge" class="space-y-5">
          <PixPayment v-if="charge.metodo === 'pix'" :cobranca="charge" />
          <BoletoPayment v-else :cobranca="charge" />
          <div
            v-if="showSimulation"
            class="space-y-2 rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--color-warning)] p-4 text-sm"
            data-testid="simulacao"
          >
            <p class="font-bold">Ambiente de teste</p>
            <p>Este pagamento é simulado: nenhum valor é debitado. Use o botão para confirmar.</p>
            <UiButton variant="secondary" data-testid="simular-pagamento" @click="simulatePayment"
              >Simular pagamento</UiButton
            >
          </div>
          <UiButton variant="ghost" class="w-full" @click="chooseAnotherMethod"
            >Escolher outra forma de pagamento</UiButton
          >
        </UiCard>

        <!-- Formulário -->
        <form v-else class="space-y-5" novalidate @submit.prevent="submit">
          <p
            v-if="message"
            role="alert"
            class="rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
            data-testid="erro-pagamento"
          >
            {{ message }}
          </p>

          <UiCard class="space-y-4">
            <h2 class="font-[var(--font-display)] text-xl font-bold">Como você quer pagar?</h2>
            <PaymentMethodPicker
              v-model="metodo"
              :parcelavel="installable"
              :max-parcelas="maxInstallments"
            />
          </UiCard>

          <UiCard class="space-y-4">
            <h2 class="font-[var(--font-display)] text-xl font-bold">Dados de quem paga</h2>
            <div>
              <label class="block text-sm font-bold" for="pagador-nome"
                >Nome completo ou razão social</label
              >
              <UiInput
                id="pagador-nome"
                v-model="pagadorNome"
                class="mt-1"
                autocomplete="name"
                data-testid="pagador-nome"
              />
              <p v-if="errors.pagadorNome" class="text-xs text-[var(--color-danger)]">
                {{ errors.pagadorNome }}
              </p>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="block text-sm font-bold" for="pagador-documento">CPF ou CNPJ</label>
                <UiInput
                  id="pagador-documento"
                  v-model="documento"
                  mask="document"
                  class="mt-1"
                  placeholder="000.000.000-00"
                  data-testid="pagador-documento"
                />
                <p v-if="errors.documento" class="text-xs text-[var(--color-danger)]">
                  {{ errors.documento }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-bold" for="pagador-email"
                  >E-mail
                  <span class="font-normal text-[var(--color-muted)]">(opcional)</span></label
                >
                <UiInput
                  id="pagador-email"
                  v-model="email"
                  type="email"
                  class="mt-1"
                  autocomplete="email"
                  data-testid="pagador-email"
                />
                <p v-if="errors.email" class="text-xs text-[var(--color-danger)]">
                  {{ errors.email }}
                </p>
              </div>
            </div>
          </UiCard>

          <UiCard v-if="metodo === 'cartao'" class="space-y-4">
            <h2 class="font-[var(--font-display)] text-xl font-bold">Dados do cartão</h2>
            <CardFields
              v-model:numero="cartaoNumero"
              v-model:titular="titular"
              v-model:validade="validade"
              v-model:cvv="cvv"
              v-model:parcelas="parcelas"
              :errors="errors"
              :parcelas-options="installmentOptions"
            />
          </UiCard>

          <UiButton
            type="submit"
            size="lg"
            class="w-full"
            :disabled="sending || isSubmitting"
            data-testid="pagar"
          >
            {{ sending ? 'Processando…' : submitLabel }}
          </UiButton>
          <p class="flex items-center justify-center gap-2 text-xs text-[var(--color-muted)]">
            <ShieldCheckIcon :size="15" aria-hidden="true" />
            Não guardamos o número nem o código de segurança do seu cartão.
          </p>
        </form>
      </div>

      <aside class="space-y-4 lg:sticky lg:top-6">
        <UiCard class="space-y-3" data-testid="resumo-pedido">
          <h2 class="font-[var(--font-display)] text-xl font-bold">Resumo</h2>
          <div class="flex justify-between text-sm">
            <span>Plano</span><strong>{{ plan.nome }}</strong>
          </div>
          <div class="flex justify-between text-sm">
            <span>Assinatura</span><strong>{{ period === 'anual' ? 'Anual' : 'Mensal' }}</strong>
          </div>
          <template v-if="showDiscount">
            <div class="flex justify-between text-sm">
              <span>Preço cheio</span><span>{{ formatCurrency(fullPrice) }}</span>
            </div>
            <div
              class="flex justify-between gap-3 text-sm text-[var(--color-success)]"
              data-testid="resumo-desconto"
            >
              <span>{{ discountLabel }}</span
              ><strong class="whitespace-nowrap">− {{ formatCurrency(fullPrice - price) }}</strong>
            </div>
          </template>
          <div
            class="flex justify-between border-t border-[var(--color-border)] pt-3 text-lg font-bold"
          >
            <span>Total</span><span data-testid="resumo-total">{{ formatCurrency(price) }}</span>
          </div>
          <p v-if="showDiscount" class="text-xs text-[var(--color-muted)]">
            O desconto vale só para esta mensalidade.
          </p>
          <p v-if="subscription?.vigenteAte" class="text-xs text-[var(--color-muted)]">
            Seu plano atual vale até {{ formatDate(subscription.vigenteAte) }}. Renovar o mesmo
            plano soma o período; trocar de plano começa hoje.
          </p>
        </UiCard>
      </aside>
    </div>
  </div>
</template>
