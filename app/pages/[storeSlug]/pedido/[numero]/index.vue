<script setup lang="ts">
import { describeItem, measureOf } from '~/features/products/utils/measure'
import {
  CheckIcon,
  CopyIcon,
  CreditCardIcon,
  MapPinIcon,
  MessageCircleIcon,
  NavigationIcon,
  PencilIcon,
  PlusIcon,
  Share2Icon,
  StarIcon,
  StoreIcon,
} from '@lucide/vue'
import type { components } from '../../../../../shared/api/generated/schema'
import { useCartStore } from '~/features/cart/stores/cart'
import DeliveryCode from '~/features/delivery/components/DeliveryCode.vue'
import OrderHeader from '~/features/orders/components/OrderHeader.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import { usePendingOrder } from '~/features/orders/composables/usePendingOrder'
import {
  isFinalStatus,
  normalizeStatus,
  orderSteps,
  paymentLabel,
  statusHeadline,
} from '~/features/orders/utils/status'
import { clearCheckoutDraft } from '~/features/checkout/utils/draft'
import { isSafeWhatsAppUrl } from '~/utils/whatsapp'

type OrderView = components['schemas']['AcompanhamentoResponse'] & { linkToken?: string }

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const orderNumber = String(route.params.numero).toUpperCase()
const linkToken = typeof route.query.t === 'string' ? route.query.t : undefined
const home = `/${slug}`
const cart = useCartStore()
const pending = usePendingOrder(slug)
const copied = ref(false)
const canShare = ref(false)
/** Pedido criado neste aparelho e ainda pendente: dá para voltar e editar. */
const ownedHere = ref(false)

// Busca no navegador: é ele que tem a chave do link e o cookie do aparelho.
const {
  data: order,
  status: loadStatus,
  error,
  refresh,
} = useFetch<OrderView>(`/api/storefront/${encodeURIComponent(slug)}/orders/${orderNumber}`, {
  query: linkToken ? { t: linkToken } : {},
  server: false,
  lazy: true,
})

useHead({ title: `Pedido #${orderNumber} — Mesa` })

const status = computed(() => normalizeStatus(order.value?.status))
const steps = computed(() => orderSteps(order.value?.tipo))
const currentStep = computed(() => steps.value.findIndex((step) => step.key === status.value))
const stopped = computed(() => status.value === 'cancelado' || status.value === 'expirado')
const canEdit = computed(() => Boolean(order.value?.editavel) && ownedHere.value)
/** A loja pública não vende: a API não devolve os preços estimados. */
const hasPrices = computed(() => typeof order.value?.totalAjustado === 'number')
const tracking = computed(() => order.value?.rastreio)
// O link vai para outras pessoas: sai sempre com o endereço oficial, mesmo de quem abriu pelo antigo.
const siteUrl = useSiteUrl()
const trackingLink = computed(() =>
  order.value?.linkToken
    ? `${siteUrl}/${slug}/pedido/${orderNumber}?t=${order.value.linkToken}`
    : '',
)
const trackingPath = computed(() => ({
  path: `/${slug}/pedido/${orderNumber}/rastreio`,
  query: order.value?.linkToken ? { t: order.value.linkToken } : {},
}))
const whatsappUrl = computed(() => {
  const url = order.value?.whatsappUrl
  return url && isSafeWhatsAppUrl(url) ? url : undefined
})
const statusDescription = computed(() => {
  switch (status.value) {
    case 'pendente':
      return 'Envie a mensagem pelo WhatsApp. O pedido só vale depois que a loja confirmar o recebimento.'
    case 'novo':
      return 'A loja recebeu seu pedido e vai começar a separar.'
    case 'em_separacao':
      return 'Estamos separando os itens do seu pedido.'
    case 'saiu_para_entrega':
      return order.value?.tipo === 'retirada'
        ? 'Seu pedido está pronto. É só passar na loja.'
        : 'Seu pedido está a caminho.'
    case 'concluido':
      return 'Obrigado pela preferência!'
    case 'cancelado':
      return order.value?.motivoCancelamento || 'A loja cancelou este pedido.'
    case 'expirado':
      return 'A loja não recebeu a mensagem a tempo. Faça o pedido novamente.'
    default:
      return ''
  }
})

onMounted(() => {
  cart.setTenant(slug)
  ownedHere.value = pending.matches(orderNumber)
  canShare.value = typeof navigator.share === 'function'
})

// A loja confirmou: o pedido deixa de ser editável, então a sacola e o
// rascunho deste aparelho já cumpriram o papel.
watch(
  order,
  (value) => {
    if (!value || !import.meta.client || !pending.matches(orderNumber)) return
    if (value.confirmado) {
      cart.clear()
      clearCheckoutDraft(slug)
    }
    if (value.confirmado || isFinalStatus(value.status)) {
      pending.clear()
      ownedHere.value = false
    }
  },
  { immediate: true },
)

// Enquanto espera a confirmação consulta mais vezes; depois, com calma.
useIntervalFn(
  () => {
    if (document.visibilityState !== 'visible' || !order.value) return
    if (!isFinalStatus(order.value.status)) refresh()
  },
  computed(() => (status.value === 'pendente' ? 6000 : 12000)),
)

/**
 * Voltar leva ao início — exceto com o pedido ainda não confirmado, quando
 * volta para o checkout, para trocar endereço, pagamento ou itens.
 */
async function goBack() {
  await navigateTo(canEdit.value ? `/${slug}/checkout` : home)
}

async function copyLink() {
  if (!trackingLink.value) return
  try {
    await navigator.clipboard.writeText(trackingLink.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 2200)
  } catch {
    copied.value = false
  }
}

async function shareLink() {
  if (!trackingLink.value) return
  try {
    await navigator.share({
      title: `Pedido #${orderNumber}`,
      text: `Acompanhe o pedido #${orderNumber}`,
      url: trackingLink.value,
    })
  } catch {
    // compartilhamento cancelado pelo usuário
  }
}
</script>

<template>
  <div class="pb-[calc(var(--space-8)+var(--safe-bottom))]">
    <OrderHeader
      eyebrow="Resumo do pedido"
      :title="`Pedido #${orderNumber}`"
      :home-to="home"
      :store-name="order?.loja?.nome"
      :logo-url="order?.loja?.logoUrl"
      :back-label="canEdit ? 'Voltar e editar o pedido' : 'Voltar ao início'"
      @back="goBack"
    />

    <StorefrontSkeleton v-if="!order && loadStatus !== 'error'" class="mt-5" />
    <ErrorState
      v-else-if="error || !order"
      class="mt-5"
      title="Não encontramos este pedido"
      description="Confira se o link está completo. Ele vale por alguns dias depois do pedido."
      @retry="refresh"
    />

    <div v-else class="mt-5 space-y-4">
      <UiCard :class="stopped ? 'border-[var(--color-danger)]' : ''">
        <p class="eyebrow">{{ order.loja?.nome ?? 'Seu pedido' }}</p>
        <h2 class="mt-1 font-[var(--font-display)] text-xl font-bold" aria-live="polite">
          {{ statusHeadline(order.status, order.tipo) }}
        </h2>
        <p class="mt-1 text-sm text-[var(--color-muted)]">{{ statusDescription }}</p>
        <ol v-if="!stopped" class="steps mt-4" aria-label="Andamento do pedido">
          <li
            v-for="(step, index) in steps"
            :key="step.key"
            :data-state="index < currentStep ? 'done' : index === currentStep ? 'current' : 'next'"
            :aria-current="index === currentStep ? 'step' : undefined"
          >
            <span class="dot"><CheckIcon v-if="index < currentStep" :size="12" /></span>
            <span class="label">{{ step.label }}</span>
          </li>
        </ol>
      </UiCard>

      <UiCard v-if="order.avaliacaoToken" class="space-y-3" data-testid="convite-avaliar">
        <h2 class="font-[var(--font-display)] text-lg font-bold">Como foi a compra?</h2>
        <p class="text-sm text-[var(--color-muted)]">
          A sua nota ajuda quem ainda vai comprar nesta loja.
        </p>
        <NuxtLink
          class="block"
          :to="{
            path: `/${slug}/pedido/${orderNumber}/avaliar`,
            query: { a: order.avaliacaoToken },
          }"
        >
          <UiButton class="w-full"
            ><StarIcon :size="18" aria-hidden="true" />Avaliar a compra</UiButton
          >
        </NuxtLink>
      </UiCard>

      <UiCard v-if="status === 'pendente'" class="space-y-3">
        <h2 class="font-[var(--font-display)] text-lg font-bold">Falta enviar a mensagem</h2>
        <p class="text-sm text-[var(--color-muted)]">
          Abrir o WhatsApp não basta: a loja só confirma depois de receber a mensagem com o número
          <strong class="text-[var(--color-foreground)]">#{{ orderNumber }}</strong
          >.
        </p>
        <a
          v-if="whatsappUrl"
          :href="whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="block"
        >
          <UiButton class="w-full"><MessageCircleIcon :size="18" />Enviar pelo WhatsApp</UiButton>
        </a>
        <div v-if="canEdit" class="grid gap-2 min-[380px]:grid-cols-2">
          <NuxtLink :to="`/${slug}/checkout`">
            <UiButton variant="outline" class="w-full"
              ><PencilIcon :size="17" />Editar pedido</UiButton
            >
          </NuxtLink>
          <NuxtLink :to="home">
            <UiButton variant="outline" class="w-full"
              ><PlusIcon :size="17" />Adicionar itens</UiButton
            >
          </NuxtLink>
        </div>
        <p v-if="canEdit" class="text-xs text-[var(--color-muted)]">
          Enquanto a loja não confirmar, você pode trocar o endereço, a forma de pagamento ou os
          itens.
        </p>
      </UiCard>

      <DeliveryCode v-if="order.codigoEntrega" :code="order.codigoEntrega" />

      <UiCard v-if="order.confirmado && !isFinalStatus(order.status)" class="space-y-3">
        <h2 class="font-[var(--font-display)] text-lg font-bold">Acompanhe seu pedido</h2>
        <p class="text-sm text-[var(--color-muted)]">
          Guarde este link: é por ele que você volta a este pedido, neste ou em outro aparelho.
        </p>
        <p class="link-box" data-testid="tracking-link">{{ trackingLink }}</p>
        <div class="grid gap-2" :class="canShare ? 'grid-cols-2' : ''">
          <UiButton variant="outline" class="w-full" @click="copyLink">
            <component :is="copied ? CheckIcon : CopyIcon" :size="17" />{{
              copied ? 'Link copiado' : 'Copiar link'
            }}
          </UiButton>
          <UiButton v-if="canShare" variant="outline" class="w-full" @click="shareLink">
            <Share2Icon :size="17" />Compartilhar
          </UiButton>
        </div>
        <NuxtLink v-if="tracking?.ativo" :to="trackingPath" class="block">
          <UiButton size="lg" class="w-full">
            <NavigationIcon :size="18" />Ver {{ tracking.entregadorNome ?? 'o entregador' }} no mapa
          </UiButton>
        </NuxtLink>
      </UiCard>

      <UiCard>
        <h2 class="font-[var(--font-display)] text-lg font-bold">Itens</h2>
        <div
          v-for="item in order.itens"
          :key="item.id"
          class="border-b border-[var(--color-border)] py-3 last:border-0"
        >
          <div class="flex justify-between gap-3">
            <span>{{ describeItem(item.qtd ?? 1, item.nomeProduto ?? '', measureOf(item)) }}</span>
            <MoneyDisplay v-if="hasPrices" :value="item.valorFinal ?? 0" />
          </div>
          <p
            v-for="extra in item.adicionais"
            :key="extra.nome"
            class="text-xs text-[var(--color-muted)]"
          >
            + {{ extra.nome }}
          </p>
          <p v-if="item.observacao" class="mt-1 text-xs text-[var(--color-muted)]">
            Obs.: {{ item.observacao }}
          </p>
        </div>
      </UiCard>

      <UiCard class="space-y-2">
        <h2 class="font-[var(--font-display)] text-lg font-bold">Entrega e pagamento</h2>
        <p class="flex items-start gap-2 text-sm">
          <component
            :is="order.tipo === 'retirada' ? StoreIcon : MapPinIcon"
            :size="17"
            class="mt-0.5 flex-none"
          />
          <span class="break-words">{{
            order.tipo === 'retirada' ? 'Retirada no local' : order.enderecoResumo
          }}</span>
        </p>
        <p class="flex items-center gap-2 text-sm">
          <CreditCardIcon :size="17" class="flex-none" />{{ paymentLabel(order.formaPagamento) }}
          <span v-if="order.trocoPara" class="text-[var(--color-muted)]">
            · troco para <MoneyDisplay :value="order.trocoPara" />
          </span>
        </p>
        <p v-if="order.observacao" class="text-sm text-[var(--color-muted)]">
          {{ order.observacao }}
        </p>
      </UiCard>

      <p
        v-if="!hasPrices"
        class="text-sm text-[var(--color-muted)]"
        data-testid="pedido-sem-precos"
      >
        Os preços não vão no pedido: quem atender informa os valores na resposta pelo WhatsApp.
      </p>
      <UiCard v-else class="space-y-2">
        <div class="flex justify-between text-sm">
          <span>Subtotal</span><MoneyDisplay :value="order.subtotal ?? 0" />
        </div>
        <div v-if="order.ajustes" class="flex justify-between text-sm">
          <span>Ajustes</span><MoneyDisplay :value="order.ajustes" />
        </div>
        <div
          v-if="order.desconto"
          class="flex justify-between gap-3 text-sm text-[var(--color-primary)]"
          data-testid="desconto-cupom"
        >
          <span
            >Cupom<span class="block text-xs text-[var(--color-muted)]">{{
              order.cupom
            }}</span></span
          ><span class="shrink-0">− <MoneyDisplay :value="order.desconto" /></span>
        </div>
        <div v-if="order.tipo !== 'retirada'" class="flex justify-between text-sm">
          <span>Entrega</span><MoneyDisplay :value="order.frete ?? 0" />
        </div>
        <div
          class="flex justify-between border-t border-[var(--color-border)] pt-3 text-lg font-bold"
        >
          <span>Total</span><MoneyDisplay :value="order.totalAjustado ?? 0" />
        </div>
      </UiCard>

      <NuxtLink v-if="isFinalStatus(order.status)" :to="home" class="block">
        <UiButton size="lg" class="w-full">Fazer um novo pedido</UiButton>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.steps {
  display: grid;
  gap: var(--space-2);
}
.steps li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-muted);
  font-size: var(--text-sm);
}
.dot {
  display: grid;
  width: 1.25rem;
  height: 1.25rem;
  flex: none;
  place-items: center;
  border: 2px solid var(--color-border);
  border-radius: 50%;
  color: var(--color-primary-foreground);
}
.steps li[data-state='done'] .dot {
  border-color: var(--color-success);
  background: var(--color-success);
}
.steps li[data-state='current'] {
  color: var(--color-foreground);
  font-weight: var(--weight-bold);
}
.steps li[data-state='current'] .dot {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary), transparent 82%);
}
.link-box {
  overflow-wrap: anywhere;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  background: var(--color-surface-muted);
  font-size: var(--text-xs);
  user-select: all;
}
</style>
