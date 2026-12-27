<script setup lang="ts">
import { BadgePercentIcon, PencilIcon, PlusIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
import { useAuth } from '~/features/auth/composables/useAuth'
import { errorMessage } from '~/features/billing/utils/errors'
import { couponValue, shortCurrency } from '~/features/coupons/coupons'
import { describePeriod } from '~/utils/date'

type Coupon = components['schemas']['CupomResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Cupons — ${BRAND}` })

const { user } = useAuth()
const { data: coupons, status, error, refresh } = await useFetch<Coupon[]>('/api/admin/cupons')
const publicStore = computed(() => user.value?.tipoLoja === 'PUBLICA')

const empty = () => ({
  tipo: 'VALOR' as NonNullable<Coupon['tipo']>,
  valor: 0,
  minimo: 0,
  teto: 0,
  inicio: '',
  fim: '',
  ativo: true,
})
const form = reactive(empty())
const editingId = ref<number>()
const busy = ref(false)
const failure = ref('')
const feedback = ref('')
const removing = ref<Coupon>()
const confirmOpen = ref(false)

function edit(coupon: Coupon) {
  editingId.value = coupon.id
  Object.assign(form, empty(), {
    ...coupon,
    teto: coupon.teto ?? 0,
    inicio: coupon.inicio ?? '',
    fim: coupon.fim ?? '',
  })
  failure.value = ''
}
function clear() {
  editingId.value = undefined
  Object.assign(form, empty())
  failure.value = ''
}
async function save() {
  feedback.value = ''
  failure.value =
    form.valor > 0 && form.minimo > 0 ? '' : 'Informe o desconto e o valor mínimo do pedido.'
  if (failure.value) return
  busy.value = true
  try {
    await $fetch(`/api/admin/cupons${editingId.value ? `/${editingId.value}` : ''}`, {
      method: editingId.value ? 'PUT' : 'POST',
      body: {
        tipo: form.tipo,
        valor: form.valor,
        minimo: form.minimo,
        teto: form.tipo === 'PERCENTUAL' && form.teto > 0 ? form.teto : undefined,
        inicio: form.inicio || undefined,
        fim: form.fim || undefined,
        ativo: form.ativo,
      },
    })
    clear()
    feedback.value = 'Cupom salvo.'
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar o cupom. Revise os valores.')
  } finally {
    busy.value = false
  }
}
async function remove() {
  if (!removing.value) return
  feedback.value = ''
  try {
    await $fetch(`/api/admin/cupons/${removing.value.id}`, { method: 'DELETE' })
    if (editingId.value === removing.value.id) clear()
    feedback.value = 'Cupom removido.'
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível remover o cupom.')
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Promoção"
      title="Cupons de desconto"
      description="O desconto entra sozinho quando os itens chegam ao valor mínimo. Vale um cupom por pedido: o que mais desconta."
    />
    <EmptyState
      v-if="publicStore"
      title="Loja pública não tem cupom"
      description="Ela só ajuda no pedido a outra loja, e quem dá o preço é quem vende."
    />
    <div v-else class="grid items-start gap-5 xl:grid-cols-[1fr_24rem]">
      <div class="space-y-3">
        <p
          v-if="feedback"
          role="status"
          class="rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
        >
          {{ feedback }}
        </p>
        <AdminListSkeleton v-if="status === 'pending' && !coupons" />
        <ErrorState
          v-else-if="error"
          title="Não foi possível carregar os cupons"
          @retry="refresh"
        />
        <EmptyState
          v-else-if="!coupons?.length"
          title="Nenhum cupom cadastrado"
          description="Crie o primeiro para ele aparecer no alto do cardápio."
        />
        <UiCard
          v-for="coupon in coupons"
          :key="coupon.id"
          class="flex flex-wrap items-center gap-3"
          data-testid="cupom"
        >
          <span
            class="grid size-11 flex-none place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
            ><BadgePercentIcon :size="19" aria-hidden="true"
          /></span>
          <div class="min-w-0 flex-1 basis-40">
            <strong
              >{{ couponValue(coupon) }} acima de {{ shortCurrency(coupon.minimo ?? 0) }}</strong
            >
            <p class="text-sm text-[var(--color-muted)]">
              {{ describePeriod(coupon.inicio, coupon.fim)
              }}<template v-if="coupon.teto"> · até {{ shortCurrency(coupon.teto) }}</template>
            </p>
          </div>
          <UiBadge :tone="coupon.noAr ? 'success' : 'neutral'">{{
            coupon.noAr ? 'No ar' : coupon.ativo ? 'Fora do período' : 'Desligado'
          }}</UiBadge>
          <div class="flex">
            <UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Editar cupom de ${couponValue(coupon)}`"
              @click="edit(coupon)"
              ><PencilIcon :size="17"
            /></UiButton>
            <UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Remover cupom de ${couponValue(coupon)}`"
              @click="((removing = coupon), (confirmOpen = true))"
              ><Trash2Icon :size="17"
            /></UiButton>
          </div>
        </UiCard>
      </div>
      <form novalidate @submit.prevent="save">
        <UiCard class="space-y-4">
          <h2 class="font-[var(--font-display)] text-xl font-bold">
            {{ editingId ? 'Editar cupom' : 'Novo cupom' }}
          </h2>
          <label class="block text-sm font-bold"
            >Tipo de desconto
            <select
              v-model="form.tipo"
              class="mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-normal"
            >
              <option value="VALOR">Valor em reais</option>
              <option value="PERCENTUAL">Porcentagem</option>
            </select>
          </label>
          <div class="grid grid-cols-2 gap-3">
            <label class="block text-sm font-bold"
              >{{ form.tipo === 'VALOR' ? 'Desconto (R$)' : 'Desconto (%)'
              }}<UiInput
                v-model="form.valor"
                :mask="form.tipo === 'VALOR' ? 'currency' : undefined"
                :type="form.tipo === 'VALOR' ? 'text' : 'number'"
                class="mt-1"
            /></label>
            <label class="block text-sm font-bold"
              >Pedido mínimo<UiInput v-model="form.minimo" mask="currency" class="mt-1"
            /></label>
          </div>
          <label v-if="form.tipo === 'PERCENTUAL'" class="block text-sm font-bold"
            >Desconto máximo <span class="font-normal text-[var(--color-muted)]">(opcional)</span
            ><UiInput v-model="form.teto" mask="currency" class="mt-1"
          /></label>
          <div class="grid grid-cols-2 gap-3">
            <label class="block text-sm font-bold"
              >Começa em<UiInput v-model="form.inicio" type="date" class="mt-1"
            /></label>
            <label class="block text-sm font-bold"
              >Termina em<UiInput v-model="form.fim" type="date" class="mt-1"
            /></label>
          </div>
          <p class="text-xs text-[var(--color-muted)]">Sem datas, vale até você desligar.</p>
          <label class="flex min-h-11 items-center justify-between font-bold"
            >Cupom ligado<UiSwitch v-model="form.ativo"
          /></label>
          <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">
            {{ failure }}
          </p>
          <div class="flex gap-2">
            <UiButton v-if="editingId" class="flex-1" variant="outline" @click="clear"
              >Cancelar</UiButton
            ><UiButton type="submit" class="flex-1" :disabled="busy"
              ><PlusIcon v-if="!editingId" :size="17" aria-hidden="true" />{{
                editingId ? 'Salvar' : 'Criar cupom'
              }}</UiButton
            >
          </div>
        </UiCard>
      </form>
    </div>
    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Remover este cupom?"
      description="Os pedidos já feitos com ele não mudam."
      @confirm="remove"
    />
  </div>
</template>
