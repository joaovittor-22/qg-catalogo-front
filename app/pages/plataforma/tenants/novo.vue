<script setup lang="ts">
import { ArrowLeftIcon, StoreIcon } from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import type { components } from '../../../../shared/api/generated/schema'
import { tenantSchema, type TenantForm } from '~/features/platform/schemas'
definePageMeta({ layout: 'platform', middleware: 'platform' })
const message = ref('')
const saving = ref(false)
const { errors, defineField, handleSubmit } = useForm<TenantForm>({
  validationSchema: toTypedSchema(tenantSchema),
  initialValues: { slug: '', nome: '', adminNome: '', adminEmail: '', adminSenha: '' },
})
const [slug] = defineField('slug')
const [nome] = defineField('nome')
const [adminNome] = defineField('adminNome')
const [adminEmail] = defineField('adminEmail')
const [adminSenha] = defineField('adminSenha')
const save = handleSubmit(async (values) => {
  saving.value = true
  message.value = ''
  try {
    await $fetch<components['schemas']['TenantResponse']>('/api/platform/tenants', {
      method: 'POST',
      body: values,
    })
    await navigateTo('/plataforma/tenants')
  } catch {
    message.value = 'Não foi possível cadastrar a loja. Revise os dados e tente novamente.'
  } finally {
    saving.value = false
  }
})
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Administração da plataforma"
      title="Nova loja"
      description="Crie o tenant e o primeiro acesso administrativo."
      ><template #actions
        ><NuxtLink to="/plataforma/tenants"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <form class="mx-auto max-w-2xl" @submit.prevent="save">
      <UiCard class="space-y-4"
        ><span
          class="grid size-12 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
          ><StoreIcon
        /></span>
        <p
          v-if="message"
          role="alert"
          class="rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
        >
          {{ message }}
        </p>
        <label class="block text-sm font-bold"
          >Nome da loja<UiInput v-model="nome" class="mt-1" /><span
            class="text-xs text-[var(--color-danger)]"
            >{{ errors.nome }}</span
          ></label
        ><label class="block text-sm font-bold"
          >Slug<UiInput v-model="slug" class="mt-1" placeholder="minha-loja" /><span
            class="text-xs text-[var(--color-danger)]"
            >{{ errors.slug }}</span
          ></label
        >
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block text-sm font-bold"
            >Nome do administrador<UiInput v-model="adminNome" class="mt-1" /><span
              class="text-xs text-[var(--color-danger)]"
              >{{ errors.adminNome }}</span
            ></label
          ><label class="block text-sm font-bold"
            >E-mail<UiInput v-model="adminEmail" type="email" class="mt-1" /><span
              class="text-xs text-[var(--color-danger)]"
              >{{ errors.adminEmail }}</span
            ></label
          >
        </div>
        <label class="block text-sm font-bold"
          >Senha inicial<UiInput v-model="adminSenha" type="password" class="mt-1" /><span
            class="text-xs text-[var(--color-danger)]"
            >{{ errors.adminSenha }}</span
          ></label
        ><PasswordRules :password="adminSenha ?? ''" /><UiButton
          type="submit"
          class="w-full"
          :disabled="saving"
          >{{ saving ? 'Cadastrando…' : 'Cadastrar loja' }}</UiButton
        ></UiCard
      >
    </form>
  </div>
</template>
