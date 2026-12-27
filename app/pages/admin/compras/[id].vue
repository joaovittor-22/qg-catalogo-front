<script setup lang="ts">
import { ArrowLeftIcon, PackageCheckIcon, RotateCcwIcon, Trash2Icon, XIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'
import PurchaseAttachments from '~/features/purchasing/components/PurchaseAttachments.vue'
import PurchaseForm from '~/features/purchasing/components/PurchaseForm.vue'
import SendPurchase from '~/features/purchasing/components/SendPurchase.vue'
import {
  amountUnit,
  CHANNELS,
  isOpen,
  STATUS,
  type Purchase,
  type PurchaseRequest,
  type Supplier,
} from '~/features/purchasing/purchasing'
import { formatCurrency } from '~/utils/currency'
import { formatDateTime } from '~/utils/date'

type Action = components['schemas']['AcaoCompraRequest']['acao']
definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
const id = String(useRoute().params.id)
const endpoint = `/api/admin/compras/pedidos/${id}`
useHead({ title: `Pedido de compra nº ${id} — Mesa` })
const { data: purchase, status, error, refresh } = await useFetch<Purchase>(endpoint)
const { data: suppliers } = await useFetch<Supplier[]>('/api/admin/fornecedores')

const changed = ref(false)
const saving = ref(false)
const feedback = ref('')
const failure = ref('')
const updatePrices = ref(true)
const confirmOpen = ref(false)
const files = computed({
  get: () => purchase.value?.anexos ?? [],
  set: (anexos) => {
    if (purchase.value) purchase.value = { ...purchase.value, anexos }
  },
})
const open = computed(() => Boolean(purchase.value && isOpen(purchase.value)))
const priced = computed(() => purchase.value?.itens?.some((item) => item.precoUnit))

async function run(action: () => Promise<Purchase>, message: string, fallback: string) {
  saving.value = true
  feedback.value = ''
  failure.value = ''
  try {
    purchase.value = await action()
    feedback.value = message
    return true
  } catch (reason) {
    failure.value = errorMessage(reason, fallback)
    return false
  } finally {
    saving.value = false
  }
}
async function save(body: PurchaseRequest) {
  const saved = await run(
    () => $fetch<Purchase>(endpoint, { method: 'PUT', body }),
    'Pedido salvo.',
    'Não foi possível salvar o pedido.',
  )
  if (saved) changed.value = false
}
const MESSAGES: Record<Action, string> = {
  RECEBER: 'Pedido recebido.',
  CANCELAR: 'Pedido cancelado.',
  REABRIR: 'Pedido reaberto.',
}
function change(acao: Action) {
  return run(
    () =>
      $fetch<Purchase>(`${endpoint}/situacao`, {
        method: 'POST',
        body: { acao, atualizarPrecos: acao === 'RECEBER' && updatePrices.value },
      }),
    MESSAGES[acao],
    'Não foi possível mudar a situação do pedido.',
  )
}
async function remove() {
  failure.value = ''
  try {
    await $fetch(endpoint, { method: 'DELETE' })
    await navigateTo('/admin/compras')
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível apagar o pedido.')
  }
}
function sent(updated: Purchase, message: string) {
  purchase.value = updated
  feedback.value = message
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Pedido de compra"
      :title="`nº ${id}${purchase ? ` · ${purchase.fornecedorNome}` : ''}`"
      ><template #actions
        ><NuxtLink
          to="/admin/compras"
          class="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 font-bold hover:bg-[var(--color-surface-muted)]"
          ><ArrowLeftIcon :size="17" aria-hidden="true" />Voltar</NuxtLink
        ></template
      ></PageHeader
    >
    <AdminListSkeleton v-if="status === 'pending' && !purchase" />
    <ErrorState
      v-else-if="error || !purchase"
      title="Não foi possível carregar o pedido de compra"
      @retry="refresh"
    />
    <template v-else>
      <div
        class="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--color-muted)]"
      >
        <UiBadge :tone="STATUS[purchase.status ?? 'RASCUNHO'].tone" data-testid="situacao">{{
          STATUS[purchase.status ?? 'RASCUNHO'].label
        }}</UiBadge>
        <span>Criado em {{ formatDateTime(purchase.criadoEm ?? '') }}</span>
        <span v-if="purchase.enviadoEm"
          >Enviado em {{ formatDateTime(purchase.enviadoEm)
          }}<template v-if="purchase.canal"> ({{ CHANNELS[purchase.canal] }})</template></span
        >
        <span v-if="purchase.recebidoEm"
          >Recebido em {{ formatDateTime(purchase.recebidoEm) }}</span
        >
      </div>
      <p
        v-if="feedback"
        role="status"
        class="mb-4 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
      >
        {{ feedback }}
      </p>
      <p v-if="failure" role="alert" class="mb-4 text-sm text-[var(--color-danger)]">
        {{ failure }}
      </p>
      <div class="grid items-start gap-5 xl:grid-cols-[1fr_24rem]">
        <PurchaseForm
          v-if="open"
          v-model:changed="changed"
          :suppliers="suppliers ?? []"
          :purchase="purchase"
          :saving="saving"
          @save="save"
        />
        <UiCard v-else>
          <h2 class="font-[var(--font-display)] text-xl font-bold">Itens do pedido</h2>
          <ul class="mt-2 divide-y divide-[var(--color-border)]">
            <li
              v-for="item in purchase.itens"
              :key="item.nome"
              class="flex justify-between gap-3 py-2 text-sm"
            >
              <span class="min-w-0 break-words"
                >{{ (item.qtd ?? 0).toLocaleString('pt-BR') }} {{ amountUnit(item.unidadeVenda) }} ·
                {{ item.nome }}</span
              ><strong v-if="item.total" class="flex-none tabular-nums">{{
                formatCurrency(item.total)
              }}</strong>
            </li>
          </ul>
          <p
            v-if="purchase.total"
            class="flex justify-between border-t border-[var(--color-border)] pt-3 font-bold tabular-nums"
          >
            <span>Total</span><span>{{ formatCurrency(purchase.total) }}</span>
          </p>
          <p v-if="purchase.observacao" class="mt-3 whitespace-pre-line break-words text-sm">
            {{ purchase.observacao }}
          </p>
        </UiCard>
        <div class="space-y-5">
          <SendPurchase v-if="open" :purchase="purchase" :disabled="changed" @sent="sent" />
          <PurchaseAttachments v-model="files" :purchase="purchase" />
          <UiCard class="space-y-3">
            <h2 class="font-[var(--font-display)] text-xl font-bold">Situação</h2>
            <template v-if="open">
              <label
                v-if="priced"
                class="flex min-h-11 items-center justify-between gap-3 text-sm font-bold"
                ><span
                  >Atualizar o preço de compra<span
                    class="block text-xs font-normal text-[var(--color-muted)]"
                    >Os preços deste pedido passam a valer nos produtos.</span
                  ></span
                ><UiSwitch v-model="updatePrices" class="flex-none"
              /></label>
              <UiButton class="w-full" :disabled="saving || changed" @click="change('RECEBER')"
                ><PackageCheckIcon :size="17" aria-hidden="true" />Marcar como recebido</UiButton
              >
              <UiButton
                class="w-full"
                variant="outline"
                :disabled="saving"
                @click="change('CANCELAR')"
                ><XIcon :size="17" aria-hidden="true" />Cancelar pedido</UiButton
              >
            </template>
            <UiButton
              v-else
              class="w-full"
              variant="outline"
              :disabled="saving"
              @click="change('REABRIR')"
              ><RotateCcwIcon :size="17" aria-hidden="true" />Reabrir pedido</UiButton
            >
            <UiButton
              class="w-full text-[var(--color-danger)]"
              variant="ghost"
              @click="confirmOpen = true"
              ><Trash2Icon :size="17" aria-hidden="true" />Apagar pedido</UiButton
            >
          </UiCard>
        </div>
      </div>
    </template>
    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Apagar este pedido de compra?"
      :description="
        files.length
          ? `Os ${files.length} arquivos anexados são apagados junto, de vez.`
          : 'Ele some da lista, de vez.'
      "
      @confirm="remove"
    />
  </div>
</template>
