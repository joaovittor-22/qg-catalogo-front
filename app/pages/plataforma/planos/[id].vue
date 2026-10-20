<script setup lang="ts">
import { ArrowLeftIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import PlanForm from '~/features/billing/components/PlanForm.vue'
import {
  formToPlanRequest,
  planToForm,
  type PlanForm as PlanFormValues,
} from '~/features/billing/schemas'
import { errorMessage } from '~/features/billing/utils/errors'

type Plan = components['schemas']['PlanoResponse']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const id = Number(useRoute().params.id)
const {
  data: plans,
  status,
  error,
  refresh,
} = await useFetch<Plan[]>('/api/platform/billing/planos')
const plan = computed(() => plans.value?.find((p) => p.id === id))
useHead({ title: computed(() => `${plan.value?.nome ?? 'Plano'} — Administração da plataforma`) })
const saving = ref(false)
const message = ref('')

async function save(form: PlanFormValues) {
  saving.value = true
  message.value = ''
  try {
    await $fetch(`/api/platform/billing/planos/${id}`, {
      method: 'PUT',
      body: formToPlanRequest(form),
    })
    await navigateTo('/plataforma/planos')
  } catch (e) {
    message.value = errorMessage(e, 'Não foi possível salvar o plano. Revise os dados.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Billing"
      :title="plan ? `Editar ${plan.nome}` : 'Editar plano'"
      description="Mudar o valor vale só para quem contratar depois: quem já assina mantém o preço do dia."
      ><template #actions
        ><NuxtLink to="/plataforma/planos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error || !plan"
      title="Plano não encontrado"
      @retry="refresh"
    />
    <PlanForm
      v-else
      :initial="planToForm(plan)"
      :saving="saving"
      :message="message"
      submit-label="Salvar plano"
      @submit="save"
    />
  </div>
</template>
