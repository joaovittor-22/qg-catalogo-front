<script setup lang="ts">
import { useAuth } from '~/features/auth/composables/useAuth'
import AdminProductForm from '~/features/products/components/AdminProductForm.vue'
import { ArrowLeftIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import type { ProductFormValue } from '~/features/products/schemas/product'
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { user } = useAuth()
useHead({ title: `Novo produto — ${BRAND}` })
const saving = ref(false)
const message = ref('')
async function save(value: ProductFormValue) {
  saving.value = true
  message.value = ''
  try {
    const created = await $fetch<components['schemas']['ProdutoResponse']>('/api/admin/produtos', {
      method: 'POST',
      body: value,
    })
    await navigateTo(`/admin/produtos/${created.id}`)
  } catch {
    message.value = 'Não foi possível salvar. Confira os campos e tente novamente.'
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Catálogo"
      title="Novo produto"
      description="Cadastre um item próprio da sua loja."
      ><template #actions
        ><NuxtLink to="/admin/produtos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <p
      v-if="message"
      class="mb-4 rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
    >
      {{ message }}
    </p>
    <AdminProductForm :saving="saving" :public-store="user?.tipoLoja === 'PUBLICA'" @save="save" />
  </div>
</template>
