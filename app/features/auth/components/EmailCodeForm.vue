<script setup lang="ts">
/** Código de 6 números que chegou por e-mail (entrada do admin e cadastro da loja). */
const props = defineProps<{
  error: string
  notice?: string
  pending: boolean
  submitLabel: string
}>()
const emit = defineEmits<{ confirm: [code: string]; resend: []; back: [] }>()

const code = ref('')
const localError = ref('')
const message = computed(() => localError.value || props.error)

function onInput(value: string | number | undefined) {
  code.value = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 6)
}
function submit() {
  localError.value = code.value.length === 6 ? '' : 'Digite os 6 números do código.'
  if (!localError.value) emit('confirm', code.value)
}
function resend() {
  code.value = ''
  localError.value = ''
  emit('resend')
}
</script>

<template>
  <form class="mt-6 space-y-4" novalidate @submit.prevent="submit">
    <label class="block text-sm font-semibold" for="email-code"
      >Código<UiInput
        id="email-code"
        :model-value="code"
        class="mt-2 text-center text-2xl tracking-[0.4em]"
        inputmode="numeric"
        autocomplete="one-time-code"
        placeholder="000000"
        data-testid="codigo"
        :aria-invalid="Boolean(message)"
        aria-describedby="email-code-message"
        @update:model-value="onInput"
    /></label>
    <div id="email-code-message" aria-live="polite">
      <p v-if="message" class="text-sm text-[var(--color-danger)]" data-testid="codigo-erro">
        {{ message }}
      </p>
      <p v-else-if="notice" class="text-sm text-[var(--color-success)]" data-testid="codigo-aviso">
        {{ notice }}
      </p>
    </div>
    <UiButton
      class="w-full"
      size="lg"
      type="submit"
      :disabled="pending"
      data-testid="confirmar-codigo"
      >{{ submitLabel }}</UiButton
    >
    <div class="flex flex-wrap justify-between gap-2 text-sm">
      <button
        type="button"
        class="min-h-11 font-semibold text-[var(--color-primary)] underline underline-offset-2 disabled:opacity-50"
        :disabled="pending"
        data-testid="reenviar-codigo"
        @click="resend"
      >
        Enviar outro código
      </button>
      <button
        type="button"
        class="min-h-11 font-semibold text-[var(--color-muted)] underline underline-offset-2 disabled:opacity-50"
        :disabled="pending"
        data-testid="voltar-codigo"
        @click="emit('back')"
      >
        Voltar
      </button>
    </div>
  </form>
</template>
