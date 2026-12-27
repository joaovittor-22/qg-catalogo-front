<script setup lang="ts">
import { CopyIcon, MailIcon, MessageCircleIcon, PhoneCallIcon, SendIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'
import { formatPhone } from '~/utils/phone'
import { isSafeWhatsAppUrl } from '~/utils/whatsapp'
import type { Channel, Purchase } from '../purchasing'

type Sent = components['schemas']['EnvioCompraResponse']
const props = defineProps<{ purchase: Purchase; disabled?: boolean }>()
const emit = defineEmits<{ sent: [purchase: Purchase, message: string] }>()

const withPrices = ref(false)
const busy = ref<Channel>()
const failure = ref('')
const whatsapp = ref<Sent>()
const copied = ref(false)

const options = computed(() => [
  {
    channel: 'WHATSAPP' as const,
    icon: MessageCircleIcon,
    label: 'WhatsApp',
    hint: props.purchase.fornecedorTelefone
      ? formatPhone(props.purchase.fornecedorTelefone)
      : 'Fornecedor sem telefone',
    ready: Boolean(props.purchase.fornecedorTelefone),
  },
  {
    channel: 'EMAIL' as const,
    icon: MailIcon,
    label: 'E-mail',
    hint: props.purchase.fornecedorEmail ?? 'Fornecedor sem e-mail',
    ready: Boolean(props.purchase.fornecedorEmail),
  },
  {
    channel: 'OUTRO' as const,
    icon: PhoneCallIcon,
    label: 'Já pedi de outro jeito',
    hint: 'Só marca como enviado',
    ready: true,
  },
])

async function send(channel: Channel) {
  busy.value = channel
  failure.value = ''
  whatsapp.value = undefined
  try {
    const result = await $fetch<Sent>(`/api/admin/compras/pedidos/${props.purchase.id}/envio`, {
      method: 'POST',
      body: { canal: channel, comPrecos: withPrices.value },
    })
    if (channel === 'WHATSAPP' && result.link && isSafeWhatsAppUrl(result.link)) {
      whatsapp.value = result
      copied.value = false
    }
    if (result.pedido)
      emit(
        'sent',
        result.pedido,
        channel === 'EMAIL'
          ? `Pedido enviado para ${props.purchase.fornecedorEmail}.`
          : channel === 'OUTRO'
            ? 'Pedido marcado como enviado.'
            : '',
      )
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível enviar o pedido.')
  } finally {
    busy.value = undefined
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(whatsapp.value?.texto ?? '')
    copied.value = true
  } catch {
    failure.value = 'O navegador não deixou copiar. Selecione o texto da mensagem e copie.'
  }
}
</script>

<template>
  <UiCard class="space-y-3">
    <h2 class="font-[var(--font-display)] text-xl font-bold">Enviar ao fornecedor</h2>
    <p v-if="disabled" class="text-sm text-[var(--color-warning)]" role="status">
      Salve as mudanças antes de enviar.
    </p>
    <label class="flex min-h-11 items-center justify-between gap-3 text-sm font-bold"
      ><span
        >Mostrar preços na mensagem<span class="block text-xs font-normal text-[var(--color-muted)]"
          >Desligado, o fornecedor vê só os produtos e as quantidades.</span
        ></span
      ><UiSwitch v-model="withPrices" class="flex-none"
    /></label>
    <button
      v-for="option in options"
      :key="option.channel"
      type="button"
      class="flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-left hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-60"
      :disabled="disabled || !option.ready || Boolean(busy)"
      @click="send(option.channel)"
    >
      <component
        :is="option.icon"
        :size="19"
        class="flex-none text-[var(--color-primary)]"
        aria-hidden="true"
      />
      <span class="min-w-0 flex-1"
        ><strong class="block">{{ busy === option.channel ? 'Enviando…' : option.label }}</strong
        ><span class="block break-words text-sm text-[var(--color-muted)]">{{
          option.hint
        }}</span></span
      >
    </button>
    <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">{{ failure }}</p>
    <div
      v-if="whatsapp"
      class="space-y-3 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3"
      role="status"
      data-testid="mensagem-whatsapp"
    >
      <p class="text-sm font-bold">
        {{
          whatsapp.textoNoLink
            ? 'Mensagem pronta. Abra a conversa e envie.'
            : 'A lista é longa: copie a mensagem, abra a conversa e cole.'
        }}
      </p>
      <pre class="max-h-48 overflow-y-auto whitespace-pre-wrap break-words font-sans text-sm">{{
        whatsapp.texto
      }}</pre>
      <div class="flex flex-wrap gap-2">
        <a
          :href="whatsapp.link"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex min-h-11 flex-1 basis-52 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 font-bold text-[var(--color-primary-foreground)]"
          ><SendIcon :size="17" aria-hidden="true" />Abrir no WhatsApp</a
        >
        <UiButton variant="outline" class="flex-1 basis-52" @click="copy"
          ><CopyIcon :size="17" aria-hidden="true" />{{
            copied ? 'Copiada' : 'Copiar mensagem'
          }}</UiButton
        >
      </div>
    </div>
  </UiCard>
</template>
