<script setup lang="ts">
import { BellIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'

type Preferences = components['schemas']['PreferenciasResponse']

const { data, error, refresh } = await useFetch<Preferences>('/api/admin/notificacoes', {
  key: 'notificacoes-preferencias',
})
const saving = ref(false)
const message = ref<{ tone: 'success' | 'danger'; text: string }>()

async function save(channel: 'email' | 'whatsapp', value: boolean) {
  if (!data.value || saving.value) return
  const body = { email: data.value.email, whatsapp: data.value.whatsapp, [channel]: value }
  saving.value = true
  message.value = undefined
  try {
    data.value = await $fetch<Preferences>('/api/admin/notificacoes', { method: 'PUT', body })
    message.value = { tone: 'success', text: 'Preferência salva.' }
  } catch (falha) {
    message.value = {
      tone: 'danger',
      text: errorMessage(falha, 'Não foi possível salvar. Tente de novo.'),
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UiCard class="space-y-4" data-testid="avisos-ao-cliente">
    <div class="flex items-start gap-3">
      <span
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
        ><BellIcon :size="20"
      /></span>
      <div>
        <h2 class="font-[var(--font-display)] text-xl font-bold">Avisos ao cliente</h2>
        <p class="mt-1 text-sm text-[var(--color-muted)]">
          O cliente é avisado quando o pedido é confirmado, ajustado na conferência, sai para
          entrega, é concluído ou cancelado. Escolha por onde.
        </p>
      </div>
    </div>
    <ErrorState v-if="error" title="Não foi possível carregar os avisos" @retry="refresh" />
    <template v-else-if="data">
      <div
        class="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4"
      >
        <div>
          <p class="text-sm font-bold">Por e-mail</p>
          <p class="text-xs text-[var(--color-muted)]">
            Vai para quem informou o e-mail no pedido (o campo é opcional no checkout).
          </p>
          <p
            v-if="!data.emailDisponivel"
            class="mt-1 text-xs font-semibold text-[var(--color-danger)]"
          >
            O envio de e-mail ainda não está configurado na plataforma.
          </p>
        </div>
        <UiSwitch
          :model-value="data.email"
          aria-label="Avisar por e-mail"
          :disabled="saving"
          data-testid="aviso-email"
          @update:model-value="save('email', $event)"
        />
      </div>
      <div
        class="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4"
      >
        <div>
          <p class="text-sm font-bold">Por WhatsApp</p>
          <p class="text-xs text-[var(--color-muted)]">
            Mensagem automática no telefone do pedido.
          </p>
          <p
            v-if="!data.whatsappDisponivel"
            class="mt-1 text-xs font-semibold text-[var(--color-muted)]"
          >
            Em breve: o WhatsApp automático ainda não está disponível na plataforma.
          </p>
        </div>
        <UiSwitch
          :model-value="data.whatsapp"
          aria-label="Avisar por WhatsApp"
          :disabled="saving || (!data.whatsappDisponivel && !data.whatsapp)"
          data-testid="aviso-whatsapp"
          @update:model-value="save('whatsapp', $event)"
        />
      </div>
      <p
        v-if="data.simulado"
        class="rounded-xl bg-[var(--color-surface-muted)] p-3 text-xs text-[var(--color-muted)]"
      >
        Ambiente de teste: os avisos são registrados, mas não chegam ao cliente.
      </p>
      <p
        v-if="message"
        role="status"
        class="text-sm"
        :class="
          message.tone === 'success' ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
        "
      >
        {{ message.text }}
      </p>
    </template>
  </UiCard>
</template>
