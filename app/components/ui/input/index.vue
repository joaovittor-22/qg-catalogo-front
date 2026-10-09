<script setup lang="ts">
import { cn } from '~/utils/cn'

const model = defineModel<string | number>()
const props = withDefaults(
  defineProps<{
    id?: string
    type?: string
    placeholder?: string
    disabled?: boolean
    class?: string
    mask?: 'phone' | 'cep' | 'currency'
  }>(),
  { id: undefined, type: 'text', placeholder: '', disabled: false, class: '', mask: undefined },
)

const inputType = computed(() => (props.mask ? 'text' : props.type))
const displayValue = computed(() => {
  const value = model.value ?? ''
  if (value === '') return ''
  if (props.mask === 'phone') return formatPhone(String(value))
  if (props.mask === 'cep') return formatCep(String(value))
  if (props.mask === 'currency') return formatCurrency(Number(value) || 0)
  return value
})

function update(event: Event) {
  const alvo = event.target as HTMLInputElement
  const value = alvo.value
  if (props.mask === 'phone') model.value = formatPhone(value)
  else if (props.mask === 'cep') model.value = formatCep(value)
  else if (props.mask === 'currency') model.value = parseMoneyInput(value)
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
    :class="
      cn(
        'min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-base leading-normal placeholder:text-[var(--color-muted)] disabled:opacity-50',
        props.class,
      )
    "
    @input="update"
  />
</template>
