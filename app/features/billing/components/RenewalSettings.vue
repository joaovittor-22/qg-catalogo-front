<script setup lang="ts">
import { MailIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { formatDocument, isValidDocument } from '~/features/billing/utils/documents'
import { formatDate } from '~/utils/date'

type Renewal = components['schemas']['RenewalResponse']
export type RenewalForm = components['schemas']['RenewalRequest']

/**
 * Renovação automática por e-mail: dia do vencimento, Pix ou boleto, quem paga e para onde vai o
 * aviso (só o link para pagar no painel). A página carrega e salva; aqui só o formulário.
 */
const props = defineProps<{
  renewal?: Renewal | null
  /** E-mail e pagador sugeridos quando a loja ainda não configurou. */
  defaults?: Partial<RenewalForm>
  saving?: boolean
  message?: { tone: 'success' | 'danger'; text: string }
}>()
const emit = defineEmits<{ save: [RenewalForm] }>()

const days = Array.from({ length: 28 }, (_, i) => ({ label: `Dia ${i + 1}`, value: i + 1 }))

const form = reactive({
  enabled: true,
  dueDay: Math.min(28, new Date().getDate()),
  method: 'pix' as 'pix' | 'boleto',
  payerName: '',
  payerDocument: '',
  email: '',
})
const issue = ref('')

watch(
  () => [props.renewal, props.defaults] as const,
  ([r, d]) => {
    Object.assign(form, {
      enabled: r?.enabled ?? d?.enabled ?? true,
      dueDay: r?.dueDay ?? d?.dueDay ?? form.dueDay,
      method: (r?.method ?? d?.method ?? 'pix') === 'boleto' ? 'boleto' : 'pix',
      payerName: r?.payerName ?? d?.payerName ?? '',
      payerDocument: formatDocument(r?.payerDocument ?? d?.payerDocument ?? ''),
      email: r?.email ?? d?.email ?? '',
    })
  },
  { immediate: true },
)

function submit() {
  issue.value = ''
  if (!form.payerName.trim()) issue.value = 'Informe o nome de quem paga.'
  else if (!isValidDocument(form.payerDocument)) issue.value = 'CPF ou CNPJ inválido.'
  else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
    issue.value = 'Informe o e-mail que recebe o pagamento.'
  if (issue.value) return
  emit('save', {
    enabled: form.enabled,
    dueDay: form.dueDay,
    method: form.method,
    payerName: form.payerName.trim(),
    payerDocument: form.payerDocument,
    email: form.email.trim(),
  })
}
</script>

<template>
  <UiCard class="space-y-4" data-testid="renovacao">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span
          class="grid size-10 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
          ><MailIcon :size="18"
        /></span>
        <div>
          <h3 class="font-bold">Renovação automática por e-mail</h3>
          <p class="text-sm text-[var(--color-muted)]">
            {{ renewal?.leadDays ?? 5 }} dias antes do vencimento chega um aviso no e-mail com o
            link para pagar aqui no painel (Pix ou boleto). O código nunca vai no e-mail. Depois do
            vencimento, a assinatura ainda vale por {{ renewal?.graceDays ?? 3 }} dias.
          </p>
        </div>
      </div>
      <label class="flex min-h-11 items-center gap-2 text-sm font-bold"
        >Ligada<UiSwitch v-model="form.enabled" data-testid="renovacao-ligada"
      /></label>
    </div>

    <p
      v-if="renewal?.nextDueDate && renewal.enabled"
      class="rounded-xl bg-[var(--color-surface-muted)] p-3 text-sm"
      data-testid="renovacao-proximo"
    >
      Próximo vencimento: <strong>{{ formatDate(renewal.nextDueDate) }}</strong>
    </p>

    <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="submit">
      <label class="block text-sm font-bold"
        >Dia do vencimento<UiSelect
          v-model="form.dueDay"
          class="mt-1"
          :options="days"
          data-testid="renovacao-dia"
      /></label>
      <fieldset class="text-sm font-bold">
        <legend>Forma de pagamento</legend>
        <div class="mt-1 flex gap-2">
          <label
            v-for="option in [
              { value: 'pix', label: 'Pix' },
              { value: 'boleto', label: 'Boleto' },
            ]"
            :key="option.value"
            class="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] border px-3"
            :class="
              form.method === option.value
                ? 'border-[var(--color-primary)] bg-[var(--color-secondary)]'
                : 'border-[var(--color-border)]'
            "
            ><input
              v-model="form.method"
              type="radio"
              name="renovacao-forma"
              :value="option.value"
              class="sr-only"
            />{{ option.label }}</label
          >
        </div>
      </fieldset>
      <label class="block text-sm font-bold"
        >Nome de quem paga<UiInput v-model="form.payerName" class="mt-1" autocomplete="name"
      /></label>
      <label class="block text-sm font-bold"
        >CPF ou CNPJ<UiInput
          :model-value="form.payerDocument"
          class="mt-1"
          inputmode="numeric"
          @update:model-value="form.payerDocument = formatDocument(String($event ?? ''))"
      /></label>
      <label class="block text-sm font-bold sm:col-span-2"
        >E-mail que recebe o pagamento<UiInput
          v-model="form.email"
          type="email"
          class="mt-1"
          autocomplete="email"
      /></label>
      <p
        v-if="issue || message"
        :role="issue || message?.tone === 'danger' ? 'alert' : 'status'"
        class="text-sm font-bold sm:col-span-2"
        :class="
          issue || message?.tone === 'danger'
            ? 'text-[var(--color-danger)]'
            : 'text-[var(--color-success)]'
        "
      >
        {{ issue || message?.text }}
      </p>
      <div class="sm:col-span-2">
        <UiButton type="submit" :disabled="saving" data-testid="renovacao-salvar">{{
          saving ? 'Salvando…' : 'Salvar renovação'
        }}</UiButton>
      </div>
    </form>
  </UiCard>
</template>
