<script setup lang="ts">
import { errorMessage } from '~/features/billing/utils/errors'
import PurchaseForm from '~/features/purchasing/components/PurchaseForm.vue'
import type { Purchase, PurchaseRequest, Supplier } from '~/features/purchasing/purchasing'

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
useHead({ title: `Novo pedido de compra — ${BRAND}` })
const {
  data: suppliers,
  status,
  error,
  refresh,
} = await useFetch<Supplier[]>('/api/admin/fornecedores')
const asked = Number(useRoute().query.fornecedor)
const supplierId = suppliers.value?.find((supplier) => supplier.id === asked)?.id
const saving = ref(false)
const failure = ref('')
async function save(body: PurchaseRequest) {
  saving.value = true
  failure.value = ''
  try {
    const created = await $fetch<Purchase>('/api/admin/compras/pedidos', { method: 'POST', body })
    await navigateTo(`/admin/compras/${created.id}`, { replace: true })
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar o pedido.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Compras"
      title="Novo pedido de compra"
      description="Escolha o fornecedor e os produtos. Depois de salvar, você envia e anexa a nota."
    />
    <AdminListSkeleton v-if="status === 'pending' && !suppliers" />
    <ErrorState
      v-else-if="error"
      title="Não foi possível carregar os fornecedores"
      @retry="refresh"
    />
    <EmptyState
      v-else-if="!suppliers?.length"
      title="Cadastre um fornecedor primeiro"
      description="O pedido de compra precisa de alguém para receber."
      ><NuxtLink to="/admin/fornecedores" class="font-bold text-[var(--color-primary)] underline"
        >Cadastrar fornecedor</NuxtLink
      ></EmptyState
    >
    <template v-else>
      <PurchaseForm
        :suppliers="suppliers"
        :supplier-id="supplierId"
        :saving="saving"
        @save="save"
      />
      <p v-if="failure" role="alert" class="mt-3 text-sm text-[var(--color-danger)]">
        {{ failure }}
      </p>
    </template>
  </div>
</template>
