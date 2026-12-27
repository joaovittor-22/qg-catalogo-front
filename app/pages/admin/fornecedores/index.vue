<script setup lang="ts">
import { PencilIcon, PlusIcon, Trash2Icon, TruckIcon } from '@lucide/vue'
import { useAuth } from '~/features/auth/composables/useAuth'
import { errorMessage } from '~/features/billing/utils/errors'
import type { Supplier } from '~/features/purchasing/purchasing'
import { formatPhone } from '~/utils/phone'

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
useHead({ title: `Fornecedores — ${BRAND}` })

const { user } = useAuth()
const publicStore = computed(() => user.value?.tipoLoja === 'PUBLICA')
const {
  data: suppliers,
  status,
  error,
  refresh,
} = await useFetch<Supplier[]>('/api/admin/fornecedores')

const empty = () => ({ nome: '', email: '', telefone: '', endereco: '' })
const form = reactive(empty())
const editingId = ref<number>()
const busy = ref(false)
const failure = ref('')
const feedback = ref('')
const removing = ref<Supplier>()
const confirmOpen = ref(false)
const title = ref<HTMLElement>()

function edit(supplier: Supplier) {
  editingId.value = supplier.id
  Object.assign(form, empty(), {
    nome: supplier.nome ?? '',
    email: supplier.email ?? '',
    telefone: supplier.telefone ? formatPhone(supplier.telefone) : '',
    endereco: supplier.endereco ?? '',
  })
  failure.value = ''
  // No celular o formulário fica embaixo da lista.
  title.value?.scrollIntoView({ block: 'center' })
  title.value?.focus({ preventScroll: true })
}
function clear() {
  editingId.value = undefined
  Object.assign(form, empty())
  failure.value = ''
}
async function save() {
  feedback.value = ''
  failure.value = form.nome.trim() ? '' : 'Informe o nome do fornecedor.'
  if (!failure.value && form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()))
    failure.value = 'Confira o e-mail do fornecedor.'
  if (failure.value) return
  busy.value = true
  try {
    await $fetch(`/api/admin/fornecedores${editingId.value ? `/${editingId.value}` : ''}`, {
      method: editingId.value ? 'PUT' : 'POST',
      body: {
        nome: form.nome.trim(),
        email: form.email.trim() || undefined,
        telefone: form.telefone.trim() || undefined,
        endereco: form.endereco.trim() || undefined,
      },
    })
    clear()
    feedback.value = 'Fornecedor salvo.'
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar. Confira os campos.')
  } finally {
    busy.value = false
  }
}
async function remove() {
  if (!removing.value) return
  feedback.value = ''
  failure.value = ''
  try {
    await $fetch(`/api/admin/fornecedores/${removing.value.id}`, { method: 'DELETE' })
    if (editingId.value === removing.value.id) clear()
    feedback.value = 'Fornecedor removido.'
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível remover o fornecedor.')
  }
}
const contact = (supplier: Supplier) =>
  [supplier.telefone && formatPhone(supplier.telefone), supplier.email]
    .filter(Boolean)
    .join(' · ') || 'Sem telefone nem e-mail'
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Compras"
      title="Fornecedores"
      description="De quem a loja compra. Só o admin da loja vê."
      ><template v-if="!publicStore" #actions
        ><NuxtLink
          to="/admin/compras"
          class="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 font-bold hover:bg-[var(--color-surface-muted)]"
          >Ver pedidos de compra</NuxtLink
        ></template
      ></PageHeader
    >
    <EmptyState
      v-if="publicStore"
      title="Loja pública não tem fornecedor"
      description="Ela só ajuda no pedido a outra loja, e quem compra os produtos é quem vende."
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
        <AdminListSkeleton v-if="status === 'pending' && !suppliers" />
        <ErrorState
          v-else-if="error"
          title="Não foi possível carregar os fornecedores"
          @retry="refresh"
        />
        <EmptyState
          v-else-if="!suppliers?.length"
          title="Nenhum fornecedor cadastrado"
          description="Cadastre o primeiro para vincular produtos e fazer pedidos."
        />
        <UiCard
          v-for="supplier in suppliers"
          :key="supplier.id"
          class="flex flex-wrap items-center gap-3"
          data-testid="fornecedor"
        >
          <span
            class="grid size-11 flex-none place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
            ><TruckIcon :size="19" aria-hidden="true"
          /></span>
          <div class="min-w-0 flex-1 basis-40">
            <strong class="break-words">{{ supplier.nome }}</strong>
            <p class="break-words text-sm text-[var(--color-muted)]">{{ contact(supplier) }}</p>
            <p v-if="supplier.endereco" class="break-words text-sm text-[var(--color-muted)]">
              {{ supplier.endereco }}
            </p>
          </div>
          <NuxtLink
            :to="`/admin/fornecedores/${supplier.id}`"
            class="inline-flex min-h-11 items-center rounded-[var(--radius-md)] px-3 text-sm font-bold text-[var(--color-primary)] underline"
            :aria-label="`Produtos de ${supplier.nome}`"
            >{{ supplier.produtos }}
            {{ supplier.produtos === 1 ? 'produto' : 'produtos' }}</NuxtLink
          >
          <div class="flex">
            <UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Editar ${supplier.nome}`"
              @click="edit(supplier)"
              ><PencilIcon :size="17"
            /></UiButton>
            <UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Remover ${supplier.nome}`"
              @click="((removing = supplier), (confirmOpen = true))"
              ><Trash2Icon :size="17"
            /></UiButton>
          </div>
        </UiCard>
      </div>
      <form novalidate @submit.prevent="save">
        <UiCard class="space-y-4">
          <h2
            ref="title"
            tabindex="-1"
            class="font-[var(--font-display)] text-xl font-bold outline-none"
          >
            {{ editingId ? 'Editar fornecedor' : 'Novo fornecedor' }}
          </h2>
          <label class="block text-sm font-bold"
            >Nome *<UiInput v-model="form.nome" class="mt-1" maxlength="160"
          /></label>
          <label class="block text-sm font-bold"
            >E-mail<UiInput v-model="form.email" type="email" class="mt-1" maxlength="190"
          /></label>
          <label class="block text-sm font-bold"
            >Telefone com DDD<UiInput v-model="form.telefone" mask="phone" class="mt-1"
          /></label>
          <label class="block text-sm font-bold"
            >Endereço<UiInput
              v-model="form.endereco"
              class="mt-1"
              maxlength="300"
              placeholder="Rua, número, bairro e cidade"
          /></label>
          <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">
            {{ failure }}
          </p>
          <div class="flex gap-2">
            <UiButton v-if="editingId" class="flex-1" variant="outline" @click="clear"
              >Cancelar</UiButton
            ><UiButton type="submit" class="flex-1" :disabled="busy"
              ><PlusIcon v-if="!editingId" :size="17" aria-hidden="true" />{{
                editingId ? 'Salvar' : 'Cadastrar'
              }}</UiButton
            >
          </div>
        </UiCard>
      </form>
    </div>
    <ConfirmDialog
      v-model:open="confirmOpen"
      :title="`Remover ${removing?.nome ?? 'fornecedor'}?`"
      description="O contato é apagado e os produtos ficam sem fornecedor. Os pedidos de compra já feitos continuam, com o nome."
      @confirm="remove"
    />
  </div>
</template>
