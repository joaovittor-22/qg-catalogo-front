<script setup lang="ts">
import { cn } from '~/utils/cn'
import { formatCardNumber, formatExpiry } from '~/features/billing/utils/card'
import { formatCnpj, formatCpf, formatDocument } from '~/features/billing/utils/documents'

const model = defineModel<string | number>()
const props = withDefaults(
  defineProps<{
    id?: string
    type?: string
    placeholder?: string
    disabled?: boolean
    maxlength?: number | string
    class?: string
    mask?: 'phone' | 'cep' | 'currency' | 'document' | 'cpf' | 'cnpj' | 'card' | 'expiry'
  }>(),
  {
    id: undefined,
    type: 'text',
    placeholder: '',
    disabled: false,
    maxlength: undefined,
    class: '',
    mask: undefined,
  },
)

const inputType = computed(() => (props.mask ? 'text' : props.type))
const displayValue = computed(() => {
  const value = model.value ?? ''
  if (value === '') return ''
  if (props.mask === 'phone') return formatPhone(String(value))
  if (props.mask === 'cep') return formatCep(String(value))
  if (props.mask === 'currency') return formatCurrency(Number(value) || 0)
  if (props.mask === 'document') return formatDocument(String(value))
  if (props.mask === 'cpf') return formatCpf(String(value))
  if (props.mask === 'cnpj') return formatCnpj(String(value))
  if (props.mask === 'card') return formatCardNumber(String(value))
  if (props.mask === 'expiry') return formatExpiry(String(value))
  return value
})

function update(event: Event) {
  const alvo = event.target as HTMLInputElement
  const value = alvo.value
  if (props.mask === 'phone') model.value = formatPhone(value)
  else if (props.mask === 'cep') model.value = formatCep(value)
  else if (props.mask === 'currency') model.value = parseMoneyInput(value)
  else if (props.mask === 'document') model.value = formatDocument(value)
  else if (props.mask === 'cpf') model.value = formatCpf(value)
  else if (props.mask === 'cnpj') model.value = formatCnpj(value)
  else if (props.mask === 'card') model.value = formatCardNumber(value)
  else if (props.mask === 'expiry') model.value = formatExpiry(value)
  else {
    model.value = props.type === 'number' && value !== '' ? Number(value) : value
    return
  }

  // A mascara pode descartar o que foi digitado (digito a mais, caractere
  // invalido). Nesses casos model.value nao muda em relacao ao render
  // anterior, o Vue nao reativa o :value, e o campo continua mostrando o
  // texto cru. Devolvemos o valor formatado ao DOM na mao.
  void nextTick(() => {
    const formatado = displayValue.value
    if (alvo.value !== formatado) {
      const fimDoTexto = alvo.selectionStart === alvo.value.length
      alvo.value = String(formatado)
      // Cursor no fim quando ja estava la, para digitar nao "pular".
      if (fimDoTexto) alvo.setSelectionRange(alvo.value.length, alvo.value.length)
    }
  })
}
</script>

<template>
  <input
    :id="id"
    :value="displayValue"
    :type="inputType"
    :inputmode="mask === 'currency' ? 'decimal' : mask ? 'numeric' : undefined"
    :placeholder="placeholder"
    :disabled="disabled"
    :maxlength="maxlength"
    :class="
      cn(
        'min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-base leading-normal placeholder:text-[var(--color-muted)] disabled:opacity-50',
        props.class,
      )
    "
    @input="update"
  />
</template>
