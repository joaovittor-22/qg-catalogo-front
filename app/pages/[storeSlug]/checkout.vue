<script setup lang="ts">
import { describeItem } from '~/features/products/utils/measure'
import { lineTotal, productQuantity } from '~/features/cart/utils/cart'
import {
  ChevronLeftIcon,
  CreditCardIcon,
  MapPinIcon,
  MessageCircleIcon,
  PackageIcon,
  StoreIcon,
} from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { FetchError } from 'ofetch'
import { useForm } from 'vee-validate'
import type { components } from '../../../shared/api/generated/schema'
import type { MissingPreference } from '~/features/cart/types'
import { useCartStore } from '~/features/cart/stores/cart'
import {
  checkoutSchema,
  storeWhatsappError,
  type CheckoutValues,
} from '~/features/checkout/schemas/checkout'
import { readCheckoutDraft, saveCheckoutDraft } from '~/features/checkout/utils/draft'
import {
  forgetAddresses,
  readSavedAddresses,
  saveAddress,
  type SavedAddress,
} from '~/features/checkout/utils/saved-addresses'
import { orderText } from '~/features/checkout/utils/order-text'
import { usePendingOrder } from '~/features/orders/composables/usePendingOrder'
import { paymentLabel } from '~/features/orders/utils/status'
import type { CatalogPayload, Substitute } from '~/features/storefront/types'
import { formatPhone, onlyDigits, phoneToE164Digits } from '~/utils/phone'
import { mapPool } from '~/utils/pool'
import { isSafeWhatsAppUrl } from '~/utils/whatsapp'
import CartSummary from '~/features/coupons/CartSummary.vue'
import ReferenceStoreNotice from '~/features/storefront/components/ReferenceStoreNotice.vue'
import CheckoutField from '~/features/checkout/components/CheckoutField.vue'
import CopyOrder from '~/features/checkout/components/CopyOrder.vue'
import { describePreference } from '~/features/cart/utils/preference'
import MissingPreferenceCard from '~/features/checkout/components/MissingPreferenceCard.vue'
import ShoppingBagLoader from '~/features/orders/components/ShoppingBagLoader.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import { errorMessage } from '~/features/billing/utils/errors'
import { formatNextOpening } from '~/utils/date'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const cart = useCartStore()
const step = ref<1 | 2 | 3>(1)
const checkoutValues = ref<CheckoutValues>()
const substitutes = ref<Record<number, Substitute[]>>({})
const loadingSubstitutes = ref(false)
const substituteLoadError = ref('')
const submitting = ref(false)
const orderError = ref('')
type Order = components['schemas']['PedidoResponse']
const pendingOrder = usePendingOrder(slug)
/** Número do pedido pendente deste aparelho: o checkout edita em vez de criar. */
const editingNumber = ref<string>()
/** Endereços usados antes neste aparelho com o telefone digitado. */
const savedAddresses = ref<SavedAddress[]>([])
const selectedAddress = ref<SavedAddress>()

const {
  data: catalog,
  status: catalogStatus,
  error: catalogError,
  refresh: refreshCatalog,
} = await useFetch<CatalogPayload>(`/api/storefront/${encodeURIComponent(slug)}/catalog`)

function handleHistoryStep(event: PopStateEvent) {
  const historyStep = Number(event.state?.checkoutStep)
  if (historyStep >= 1 && historyStep <= 3) {
    step.value = historyStep as 1 | 2 | 3
    orderError.value = ''
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}
onMounted(() => {
  cart.setTenant(slug)
  editingNumber.value = pendingOrder.read()?.numero
  // Voltou do resumo para editar: os dados já digitados reaparecem.
  const draft = readCheckoutDraft(slug)
  if (draft) resetForm({ values: { ...values, ...draft } })
  window.history.replaceState({ ...window.history.state, checkoutStep: 1 }, '')
  window.addEventListener('popstate', handleHistoryStep)
})
onBeforeUnmount(() => window.removeEventListener('popstate', handleHistoryStep))
useHead({ title: `Finalizar pedido — ${BRAND}` })

const { errors, values, defineField, handleSubmit, setFieldValue, resetForm } =
  useForm<CheckoutValues>({
    validationSchema: toTypedSchema(checkoutSchema),
    initialValues: {
      type: 'entrega',
      payment: '',
      name: '',
      phone: '',
      email: '',
      state: '',
      orderNote: '',
    },
  })
const [name] = defineField('name')
const [phone] = defineField('phone')
const [email] = defineField('email')
const [type] = defineField('type')
const [payment] = defineField('payment')
const [changeFor] = defineField('changeFor')
const [cep] = defineField('cep')
const [street] = defineField('street')
const [number] = defineField('number')
const [complement] = defineField('complement')
const [district] = defineField('district')
const [city] = defineField('city')
const [state] = defineField('state')
const [reference] = defineField('reference')
const [orderNote] = defineField('orderNote')
/** Só na loja pública: WhatsApp de quem recebe a lista, conferido na revisão (passo 3). */
const [storeWhatsapp] = defineField('storeWhatsapp')
const storeWhatsappMessage = ref('')

const store = computed(() => catalog.value?.store.empresa)
/** Não vende: o cliente diz para qual loja a lista vai. A privada recebe no número dela. */
const publicStore = computed(() => catalog.value?.store.tipo === 'PUBLICA')
/** Vendedora sem WhatsApp cadastrado: não há para onde mandar o pedido. */
const missingStoreWhatsapp = computed(() => !publicStore.value && !store.value?.whatsapp)
const minimumReached = computed(() => cart.subtotal >= (store.value?.pedidoMinimo ?? 0))
const canOrder = computed(() =>
  Boolean(
    catalog.value?.store.abertaAgora &&
    cart.lines.length &&
    minimumReached.value &&
    !missingStoreWhatsapp.value,
  ),
)

function lookupAddresses() {
  phone.value = formatPhone(phone.value)
  savedAddresses.value = readSavedAddresses(slug, phone.value)
}

function forgetSavedAddresses() {
  forgetAddresses(slug)
  savedAddresses.value = []
  selectedAddress.value = undefined
}

/**
 * RF-C08: com o CEP completo, preenche rua, bairro, cidade e UF.
 * Nao mexe em numero e complemento, que o CEP nao informa, nem sobrescreve
 * o que a pessoa ja digitou.
 */
const {
  buscando: buscandoCep,
  erro: erroCep,
  observar: observarCep,
} = useCepLookup((endereco) => {
  // Endereço salvo já está completo: a rua dele vale mais que a do CEP.
  if (selectedAddress.value && selectedAddress.value.cep === cep.value) return
  if (endereco.rua) setFieldValue('street', endereco.rua)
  if (endereco.bairro) setFieldValue('district', endereco.bairro)
  if (endereco.cidade) setFieldValue('city', endereco.cidade)
  if (endereco.uf) setFieldValue('state', endereco.uf)
})
observarCep(cep as Ref<string>)

function selectAddress(address: SavedAddress) {
  selectedAddress.value = address
  setFieldValue('cep', address.cep ?? '')
  setFieldValue('street', address.street ?? '')
  setFieldValue('number', address.number ?? '')
  setFieldValue('complement', address.complement ?? '')
  setFieldValue('district', address.district ?? '')
  setFieldValue('city', address.city ?? '')
  setFieldValue('state', address.state ?? '')
  setFieldValue('reference', address.reference ?? '')
}

const continueCheckout = handleSubmit(
  async (submitted) => {
    checkoutValues.value = submitted
    saveCheckoutDraft(slug, submitted)
    loadingSubstitutes.value = true
    substituteLoadError.value = ''
    try {
      let failures = 0
      const entries = await mapPool(cart.lines, 6, async (line) => {
        const options = await $fetch<Substitute[]>(
          `/api/storefront/${encodeURIComponent(slug)}/products/${line.productId}/substitutes`,
        ).catch(() => {
          failures += 1
          return []
        })
        return [line.productId, options] as const
      })
      // Um item sem opções ainda aceita "similar" ou "retirar"; sem nenhum, é a loja que não respondeu.
      if (failures && failures === cart.lines.length) throw new Error('Sem substitutos')
      substitutes.value = Object.fromEntries(entries)
      step.value = 2
      window.history.pushState({ ...window.history.state, checkoutStep: 2 }, '')
      window.scrollTo({ top: 0, behavior: 'auto' })
    } catch {
      substituteLoadError.value =
        'Não foi possível buscar as opções de substituição. Tente continuar novamente.'
    } finally {
      loadingSubstitutes.value = false
    }
  },
  ({ errors: formErrors }) => {
    const first = Object.keys(formErrors)[0]
    const id = first === 'orderNote' ? 'order-note' : first
    if (id) document.getElementById(id)?.focus()
  },
)

function goToReview() {
  const missingSubstitute = cart.lines.some(
    (line) => line.missingPreference === 'substituir' && !line.substituteProductId,
  )
  if (missingSubstitute) {
    orderError.value = 'Escolha o produto substituto em todos os itens marcados para substituição.'
    return
  }
  orderError.value = ''
  // Na loja pública já vem com o número cadastrado, se houver; o cliente confere ou troca.
  if (publicStore.value && !storeWhatsapp.value && store.value?.whatsapp)
    storeWhatsapp.value = formatPhone(store.value.whatsapp)
  storeWhatsappMessage.value = ''
  step.value = 3
  window.history.pushState({ ...window.history.state, checkoutStep: 3 }, '')
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function updatePreference(
  lineId: string,
  payload: { preference: MissingPreference; substitute?: { id: number; name: string } },
) {
  cart.setPreference(lineId, payload.preference, payload.substitute)
}

function requestBody(): components['schemas']['CriarPedidoRequest'] {
  const form = checkoutValues.value
  if (!form) throw new Error('Dados do checkout ausentes.')
  return {
    cliente: {
      nome: form.name.trim(),
      telefone: onlyDigits(form.phone),
      email: form.email?.trim() || undefined,
    },
    tipo: form.type,
    endereco:
      form.type === 'entrega'
        ? {
            cep: form.cep,
            rua: form.street,
            numero: form.number,
            complemento: form.complement,
            bairro: form.district,
            cidade: form.city,
            uf: form.state?.toUpperCase(),
            referencia: form.reference,
          }
        : undefined,
    formaPagamento: form.payment,
    trocoPara: form.payment === 'dinheiro' && form.changeFor ? Number(form.changeFor) : undefined,
    observacao: form.orderNote?.trim() || undefined,
    whatsappDestino: publicStore.value ? phoneToE164Digits(storeWhatsapp.value ?? '') : undefined,
    itens: cart.lines.map((line) => ({
      produtoId: line.productId,
      qtd: line.quantity,
      adicionais: line.additions.map((item) => ({ nome: item.name, preco: item.price })),
      observacao: line.note || undefined,
      preferenciaFalta: line.missingPreference,
      substitutoProdutoId:
        line.missingPreference === 'substituir' ? line.substituteProductId : undefined,
    })),
  }
}

/**
 * Com um pedido pendente deste aparelho, salva as mudanças nele (mesmo número
 * e mesmo link). Se a loja já confirmou, não há mais o que editar.
 */
async function saveOrder(): Promise<Order | undefined> {
  const pending = pendingOrder.read()
  const base = `/api/storefront/${encodeURIComponent(slug)}`
  if (pending) {
    try {
      return await $fetch<Order>(`${base}/orders/${encodeURIComponent(pending.numero)}`, {
        method: 'PUT',
        body: requestBody(),
        query: { t: pending.token },
      })
    } catch (error) {
      const status = error instanceof FetchError ? error.statusCode : undefined
      if (status === 409) {
        pendingOrder.clear()
        await navigateTo({ path: `/${slug}/pedido/${pending.numero}`, query: { t: pending.token } })
        return undefined
      }
      // Pedido antigo expirou ou sumiu: segue criando um novo.
      if (status !== 404) throw error
      pendingOrder.clear()
    }
  }
  return $fetch<Order>(`${base}/order`, { method: 'POST', body: requestBody() })
}

async function createOrder() {
  if (submitting.value || !canOrder.value) return
  storeWhatsappMessage.value = publicStore.value
    ? (storeWhatsappError(storeWhatsapp.value) ?? '')
    : ''
  if (storeWhatsappMessage.value) {
    document.getElementById('store-whatsapp')?.focus()
    return
  }
  // Voltando para editar, o número digitado reaparece.
  if (checkoutValues.value)
    saveCheckoutDraft(slug, { ...checkoutValues.value, storeWhatsapp: storeWhatsapp.value })
  submitting.value = true
  orderError.value = ''
  try {
    const order = await saveOrder()
    // A loja confirmou nesse meio-tempo: o resumo do pedido já foi aberto.
    if (!order) return
    if (!order.numero || !order.acompanhamentoToken) throw new Error('Pedido sem número.')
    if (checkoutValues.value) saveAddress(slug, checkoutValues.value)
    // A sacola fica: enquanto a loja não confirmar, dá para voltar e editar.
    pendingOrder.save({ numero: order.numero, token: order.acompanhamentoToken })
    if (order.whatsappUrl && isSafeWhatsAppUrl(order.whatsappUrl))
      window.open(order.whatsappUrl, '_blank', 'noopener,noreferrer')
    await navigateTo({
      path: `/${slug}/pedido/${order.numero}`,
      query: { t: order.acompanhamentoToken },
    })
  } catch (error) {
    orderError.value = errorMessage(
      error,
      'Não foi possível salvar o pedido. Nada foi enviado ao WhatsApp; confira os dados e tente novamente.',
    )
  } finally {
    submitting.value = false
  }
}

/** Só na loja pública: o pedido como texto, sem criar nada na loja. */
const siteUrl = useSiteUrl()
const copyText = computed(() =>
  publicStore.value && checkoutValues.value
    ? orderText({
        values: checkoutValues.value,
        lines: cart.lines,
        siteUrl,
      })
    : '',
)

async function handleBack() {
  if (submitting.value || loadingSubstitutes.value) return
  orderError.value = ''
  if (step.value > 1) {
    window.history.back()
    return
  }
  await navigateTo(`/${slug}/carrinho`, { replace: true })
}
</script>

<template>
  <StorefrontSkeleton v-if="catalogStatus === 'pending' && !catalog" />
  <ErrorState
    v-else-if="catalogError"
    title="Não foi possível abrir o checkout"
    description="Sua sacola continua salva. Verifique a conexão e tente novamente."
    @retry="refreshCatalog"
  />
  <div v-else class="pb-[calc(7rem+var(--safe-bottom))]">
    <header class="page-heading mb-6 flex items-center gap-3">
      <button
        class="grid size-11 place-items-center rounded-full bg-[var(--color-surface-muted)]"
        aria-label="Voltar"
        :disabled="submitting || loadingSubstitutes"
        @click="handleBack"
      >
        <ChevronLeftIcon :size="20" />
      </button>
      <div>
        <p class="eyebrow">
          {{ editingNumber ? `Editando o pedido #${editingNumber} · ` : '' }}Passo {{ step }} de 3
        </p>
        <h1 class="font-[var(--font-display)] text-2xl font-bold">
          {{
            step === 1
              ? 'Finalizar pedido'
              : step === 2
                ? 'Se algum item faltar'
                : 'Revise seu pedido'
          }}
        </h1>
      </div>
    </header>
    <div class="step-track mb-6" aria-hidden="true">
      <span :style="{ width: `${step * 33.333}%` }" />
    </div>

    <EmptyState
      v-if="cart.hydrated && !cart.lines.length"
      title="Sua sacola está vazia"
      description="Adicione um produto antes de finalizar o pedido."
      ><NuxtLink :to="`/${slug}`"><UiButton>Ver cardápio</UiButton></NuxtLink></EmptyState
    >

    <form v-else-if="step === 1" class="space-y-5" @submit="continueCheckout">
      <UiCard
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Como você quer receber?</h2>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <label class="selection-tile" :data-selected="type === 'entrega'"
            ><input v-model="type" type="radio" value="entrega" /><MapPinIcon
              :size="20"
            />Entrega</label
          ><label class="selection-tile" :data-selected="type === 'retirada'"
            ><input
              v-model="type"
              type="radio"
              value="retirada"
              :disabled="!store?.aceitaRetirada"
            /><StoreIcon :size="20" />Retirada</label
          >
        </div></UiCard
      >
      <UiCard class="space-y-4"
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Seus dados</h2>
        <CheckoutField id="name" label="Nome" :error="errors.name"
          ><UiInput
            id="name"
            v-model="name"
            class="mt-2"
            autocomplete="name"
            :aria-describedby="errors.name ? 'name-error' : undefined" /></CheckoutField
        ><CheckoutField id="phone" label="Telefone" :error="errors.phone"
          ><UiInput
            id="phone"
            v-model="phone"
            mask="phone"
            class="mt-2"
            inputmode="tel"
            autocomplete="tel"
            placeholder="(00) 00000-0000"
            :aria-describedby="errors.phone ? 'phone-error' : undefined"
            @blur="lookupAddresses" /></CheckoutField
        ><CheckoutField
          id="email"
          label="E-mail (opcional)"
          :error="errors.email"
          hint="Para receber o acompanhamento do pedido por e-mail."
          ><UiInput
            id="email"
            v-model="email"
            type="email"
            class="mt-2"
            autocomplete="email"
            placeholder="voce@email.com"
            data-testid="checkout-email"
            :aria-describedby="errors.email ? 'email-error' : undefined" /></CheckoutField
      ></UiCard>
      <UiCard v-if="type === 'entrega'" class="space-y-4"
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Endereço de entrega</h2>
        <fieldset
          v-if="savedAddresses.length"
          class="space-y-2"
          data-testid="checkout-enderecos-salvos"
        >
          <legend class="text-sm font-bold">Usados neste aparelho</legend>
          <button
            v-for="address in savedAddresses"
            :key="`${address.cep}-${address.street}-${address.number}-${address.complement}`"
            type="button"
            class="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left transition hover:border-[var(--color-primary)]"
            :aria-pressed="selectedAddress === address"
            :data-selected="selectedAddress === address || undefined"
            @click="selectAddress(address)"
          >
            <strong>{{ address.street }}, {{ address.number }}</strong>
            <span class="mt-1 block text-sm text-[var(--color-muted)]">
              {{ [address.complement, address.district, address.city].filter(Boolean).join(' · ') }}
            </span>
          </button>
          <UiButton variant="ghost" type="button" @click="forgetSavedAddresses"
            >Apagar deste aparelho</UiButton
          >
        </fieldset>
        <CheckoutField id="cep" label="CEP" :error="errors.cep || erroCep || undefined">
          <UiInput id="cep" v-model="cep" mask="cep" class="mt-2" autocomplete="postal-code" />
          <p v-if="buscandoCep" class="mt-1 text-sm text-[var(--color-muted)]" role="status">
            Buscando endereço…
          </p>
        </CheckoutField>
        <CheckoutField id="street" label="Rua / Avenida" :error="errors.street"
          ><UiInput id="street" v-model="street" class="mt-2" autocomplete="street-address"
        /></CheckoutField>
        <div class="grid grid-cols-[minmax(7rem,0.85fr)_minmax(0,1.65fr)] gap-3">
          <CheckoutField id="number" label="Número" :error="errors.number" hint="Ex.: 123 ou Casa 2"
            ><UiInput
              id="number"
              v-model="number"
              class="mt-2"
              maxlength="20"
              inputmode="numeric"
              autocomplete="address-line2"
              placeholder="Ex.: 123"
          /></CheckoutField>
          <CheckoutField id="complement" label="Complemento" :error="errors.complement"
            ><UiInput id="complement" v-model="complement" class="mt-2"
          /></CheckoutField>
        </div>
        <CheckoutField id="district" label="Bairro" :error="errors.district"
          ><UiInput id="district" v-model="district" class="mt-2"
        /></CheckoutField>
        <div class="grid grid-cols-[minmax(0,1fr)_4.75rem] gap-3">
          <CheckoutField id="city" label="Cidade" :error="errors.city"
            ><UiInput
              id="city"
              v-model="city"
              class="mt-2"
              autocomplete="address-level2" /></CheckoutField
          ><CheckoutField id="state" label="UF" :error="errors.state"
            ><UiInput
              id="state"
              v-model="state"
              class="mt-2 uppercase"
              maxlength="2"
              autocomplete="address-level1"
          /></CheckoutField>
        </div>
        <CheckoutField id="reference" label="Ponto de referência" :error="errors.reference"
          ><UiInput id="reference" v-model="reference" class="mt-2" /></CheckoutField
      ></UiCard>
      <UiCard
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Pagamento</h2>
        <div class="mt-3 space-y-2">
          <label
            v-for="method in catalog?.payments"
            :key="method.id"
            class="selection-tile"
            :data-selected="payment === method.tipo"
            ><input v-model="payment" type="radio" :value="method.tipo" /><CreditCardIcon
              :size="20"
            />{{ paymentLabel(method.tipo) }}</label
          >
        </div>
        <p v-if="!catalog?.payments.length" class="mt-3 text-sm text-[var(--color-danger)]">
          A loja ainda não disponibilizou formas de pagamento.
        </p>
        <p v-if="errors.payment" class="mt-2 text-xs text-[var(--color-danger)]">
          {{ errors.payment }}
        </p>
        <CheckoutField v-if="payment === 'dinheiro'" id="change" label="Troco para quanto?"
          ><UiInput
            id="change"
            v-model="changeFor"
            mask="currency"
            class="mt-2"
            inputmode="decimal"
            placeholder="Opcional" /></CheckoutField
      ></UiCard>
      <CheckoutField id="order-note" label="Observações do pedido" :error="errors.orderNote"
        ><UiTextarea id="order-note" v-model="orderNote" class="mt-2" maxlength="1000"
      /></CheckoutField>
      <p
        v-if="substituteLoadError"
        role="alert"
        class="rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-danger),white_92%)] p-3 text-sm text-[var(--color-danger)]"
      >
        {{ substituteLoadError }}
      </p>
      <p
        v-if="!catalog?.store.abertaAgora"
        role="alert"
        class="rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-danger),white_92%)] p-3 text-sm text-[var(--color-danger)]"
        data-testid="checkout-loja-fechada"
      >
        {{
          catalog?.store.proximaAbertura
            ? `A loja está fechada e abre ${formatNextOpening(catalog.store.proximaAbertura)}. O pedido fica disponível quando ela abrir.`
            : 'A loja está fechada no momento.'
        }}
      </p>
      <p
        v-else-if="missingStoreWhatsapp"
        role="status"
        class="rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-warning),white_90%)] p-3 text-sm"
        data-testid="loja-sem-whatsapp"
      >
        {{ store?.nomeFantasia ?? 'Esta loja' }} ainda não cadastrou o WhatsApp que recebe os
        pedidos. Fale com a loja para comprar.
      </p>
      <p
        v-else-if="!minimumReached"
        role="alert"
        class="rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-warning),white_90%)] p-3 text-sm"
      >
        Pedido mínimo: <MoneyDisplay :value="store?.pedidoMinimo ?? 0" />.
      </p>
      <UiButton class="w-full" size="lg" type="submit" :disabled="!canOrder">Continuar</UiButton>
    </form>

    <section v-else-if="step === 2" class="space-y-3">
      <p class="text-sm text-[var(--color-muted)]">
        Escolha o que a loja deve fazer com cada item. As substituições abaixo vêm do catálogo real.
      </p>
      <div class="grid gap-2 min-[480px]:grid-cols-3">
        <UiButton size="sm" variant="outline" @click="cart.setAllPreferences('substituir')"
          >Substituir todos</UiButton
        ><UiButton size="sm" variant="outline" @click="cart.setAllPreferences('similar')"
          >Similar em todos</UiButton
        ><UiButton size="sm" variant="outline" @click="cart.setAllPreferences('reembolsar')"
          >Retirar os que faltarem</UiButton
        >
      </div>
      <ShoppingBagLoader
        v-if="loadingSubstitutes"
        label="Buscando opções da loja…"
      /><MissingPreferenceCard
        v-for="line in cart.lines"
        v-else
        :key="line.lineId"
        :line="line"
        :of-product="productQuantity(cart.lines, line.productId)"
        :substitutes="substitutes[line.productId] ?? []"
        @change="updatePreference(line.lineId, $event)"
      />
      <p v-if="orderError" role="alert" class="text-sm text-[var(--color-danger)]">
        {{ orderError }}
      </p>
      <UiButton class="w-full" size="lg" @click="goToReview">Revisar pedido</UiButton>
    </section>

    <section v-else class="space-y-4">
      <UiCard
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Itens</h2>
        <div
          v-for="line in cart.lines"
          :key="line.lineId"
          class="border-b border-[var(--color-border)] py-3 last:border-0"
        >
          <div class="flex justify-between gap-3">
            <span>{{ describeItem(line.quantity, line.name, line.measure) }}</span
            ><MoneyDisplay :value="lineTotal(line, productQuantity(cart.lines, line.productId))" />
          </div>
          <p class="mt-1 text-xs text-[var(--color-muted)]">
            Se faltar:
            {{
              describePreference(line.missingPreference, line.substituteName, 'retirar da lista')
            }}
          </p>
        </div></UiCard
      ><UiCard
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Entrega e pagamento</h2>
        <p class="mt-3 text-sm">
          <PackageIcon :size="17" class="mr-2 inline" />{{
            checkoutValues?.type === 'entrega'
              ? 'Entrega no endereço informado'
              : 'Retirada no local'
          }}
        </p>
        <p
          v-if="checkoutValues?.type === 'entrega'"
          class="mt-2 break-words text-sm text-[var(--color-muted)]"
        >
          {{ checkoutValues.street }}, {{ checkoutValues.number }} · {{ checkoutValues.district }},
          {{ checkoutValues.city }}/{{ checkoutValues.state?.toUpperCase() }}
        </p>
        <p class="mt-2 text-sm">
          <CreditCardIcon :size="17" class="mr-2 inline" />{{
            paymentLabel(checkoutValues?.payment)
          }}
        </p></UiCard
      ><UiCard
        ><CartSummary large :subtotal="cart.subtotal" :coupons="catalog?.store.cupons ?? []" />
        <p class="mt-2 text-xs text-[var(--color-muted)]">
          A loja confirma o frete e o total final ao conferir o pedido.
        </p></UiCard
      ><ReferenceStoreNotice :type="catalog?.store.tipo" /><UiCard
        v-if="publicStore"
        class="space-y-3"
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Enviar o pedido para</h2>
        <CheckoutField
          id="store-whatsapp"
          label="WhatsApp da loja"
          :error="storeWhatsappMessage || undefined"
          :hint="
            store?.whatsapp
              ? 'Já preenchido com o número da loja. Confira ou digite outro, se a loja pediu.'
              : 'Digite o WhatsApp da loja, com DDD, para enviar a lista do pedido.'
          "
          ><UiInput
            id="store-whatsapp"
            v-model="storeWhatsapp"
            mask="phone"
            class="mt-2"
            inputmode="tel"
            autocomplete="off"
            placeholder="(00) 00000-0000"
            data-testid="checkout-whatsapp-loja"
            :aria-invalid="storeWhatsappMessage ? 'true' : undefined"
            :aria-describedby="storeWhatsappMessage ? 'store-whatsapp-error' : undefined"
            @input="storeWhatsappMessage = ''"
        /></CheckoutField>
        <p class="text-xs text-[var(--color-muted)]">
          O WhatsApp abre com a lista pronta para esse número; é só enviar.
        </p></UiCard
      ><UiCard v-else data-testid="checkout-loja-recebe"
        ><h2 class="font-[var(--font-display)] text-lg font-bold">Quem recebe o pedido</h2>
        <p class="mt-2 break-words text-sm">
          O WhatsApp abre com a lista pronta para
          <strong>{{ store?.nomeFantasia ?? 'a loja' }}</strong
          >; é só enviar.
        </p></UiCard
      >
      <p
        v-if="orderError"
        role="alert"
        class="rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-danger),white_92%)] p-3 text-sm text-[var(--color-danger)]"
      >
        {{ orderError }}
      </p>
      <p class="text-xs leading-relaxed text-[var(--color-muted)]" data-testid="aviso-privacidade">
        Seus dados (nome, telefone{{ values.type === 'entrega' ? ', endereço' : '' }} e, se
        informar, e-mail) são usados por {{ store?.nomeFantasia ?? 'esta loja' }} para preparar,
        entregar e avisar você sobre este pedido. Saiba mais na
        <NuxtLink
          to="/privacidade-clientes"
          target="_blank"
          class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >política de privacidade</NuxtLink
        >.
      </p>
      <UiButton class="w-full" size="lg" :disabled="submitting || !canOrder" @click="createOrder"
        ><MessageCircleIcon :size="18" />{{
          editingNumber ? 'Salvar alterações e abrir WhatsApp' : 'Criar pedido e abrir WhatsApp'
        }}</UiButton
      >
      <CopyOrder
        v-if="copyText"
        :text="copyText"
        :disabled="submitting"
        @taken="checkoutValues && saveAddress(slug, checkoutValues)"
      />
    </section>

    <AppLoadingOverlay :show="submitting" label="Salvando seu pedido…" />
  </div>
</template>

<style scoped>
.selection-tile {
  display: flex;
  min-height: 3.25rem;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
}
.page-heading {
  margin-inline: calc(var(--gutter-mobile) * -1);
  padding: var(--space-4) var(--gutter-mobile) 0;
}
.step-track {
  height: 0.3rem;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-surface-muted);
}
.step-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
  transition: width 420ms var(--ease-standard);
}
.selection-tile[data-selected='true'] {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-secondary);
  box-shadow: 0 0 0 1px var(--color-primary);
}
.selection-tile input {
  width: 1.15rem;
  height: 1.15rem;
  flex: none;
  accent-color: var(--color-primary);
}
[data-selected='true'][aria-pressed] {
  border-color: var(--color-primary);
  background: var(--color-secondary);
  box-shadow: 0 0 0 1px var(--color-primary);
}
</style>
