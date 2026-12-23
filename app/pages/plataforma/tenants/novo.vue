<script setup lang="ts">
import { ArrowLeftIcon, StoreIcon } from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { errorMessage } from '~/features/billing/utils/errors'
import type { components } from '../../../../shared/api/generated/schema'
import { useSuggestedSections } from '~/features/sections/composables/useSuggestedSections'
import SuggestedSections from '~/features/sections/components/SuggestedSections.vue'
import { sectionsProblem, toRequest } from '~/features/sections/sections'
import { tenantSchema, type TenantForm } from '~/features/platform/schemas'
definePageMeta({ layout: 'platform', middleware: 'platform' })
const message = ref('')
const saving = ref(false)
const sections = await useSuggestedSections()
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
  message.value = sectionsProblem(sections.value ?? [])
  if (message.value) return
  saving.value = true
  try {
    await $fetch<components['schemas']['TenantResponse']>('/api/platform/tenants', {
      method: 'POST',
      body: { ...values, secoes: sections.value && toRequest(sections.value) },
    })
    await navigateTo('/plataforma/tenants')
  } catch (error) {
    message.value = errorMessage(
      error,
      'Não foi possível cadastrar a loja. Revise os dados e tente novamente.',
    )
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
    <form class="mx-auto max-w-2xl space-y-4" @submit.prevent="save">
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
        ><PasswordRules :password="adminSenha ?? ''"
      /></UiCard>
      <SuggestedSections v-if="sections" v-model="sections" />
      <UiButton type="submit" class="w-full" size="lg" :disabled="saving">{{
        saving ? 'Cadastrando…' : 'Cadastrar loja'
      }}</UiButton>
    </form>
  </div>
</template>
