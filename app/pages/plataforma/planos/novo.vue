<script setup lang="ts">
import { ArrowLeftIcon } from '@lucide/vue'
import PlanForm from '~/features/billing/components/PlanForm.vue'
import {
  emptyPlanForm,
  formToPlanRequest,
  type PlanForm as PlanFormValues,
} from '~/features/billing/schemas'
import { errorMessage } from '~/features/billing/utils/errors'

definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: 'Novo plano — Administração da plataforma' })
const saving = ref(false)
const message = ref('')

async function save(form: PlanFormValues) {
  saving.value = true
  message.value = ''
  try {
    await $fetch('/api/platform/billing/planos', { method: 'POST', body: formToPlanRequest(form) })
    await navigateTo('/plataforma/planos')
  } catch (error) {
    message.value = errorMessage(error, 'Não foi possível criar o plano. Revise os dados.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Billing"
      title="Novo plano"
      description="Defina o que o plano inclui e se a assinatura é por mês, por ano ou nos dois."
      ><template #actions
        ><NuxtLink to="/plataforma/planos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <PlanForm
      :initial="emptyPlanForm()"
      :saving="saving"
      :message="message"
      submit-label="Criar plano"
      @submit="save"
    />
  </div>
</template>
