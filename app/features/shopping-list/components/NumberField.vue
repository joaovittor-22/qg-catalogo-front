<script setup lang="ts">
import { MinusIcon, PlusIcon } from '@lucide/vue'

const value = defineModel<number>({ required: true })
const props = defineProps<{ id: string; label: string; max: number }>()

function set(next: number) {
  value.value = Math.min(props.max, Math.max(1, Math.trunc(next) || 1))
}
/** Só ao sair do campo: apagar para digitar outro número não pode virar 1 no meio do caminho. */
function commit(event: Event) {
  const input = event.target as HTMLInputElement
  set(Number(input.value.replace(/\D/g, '').slice(0, 4)))
  input.value = String(value.value)
}
</script>

<template>
  <div class="number-field">
    <button
      type="button"
      :aria-label="`Diminuir: ${label}`"
      :disabled="value <= 1"
      @click="set(value - 1)"
    >
      <MinusIcon :size="18" aria-hidden="true" />
    </button>
    <input
      :id="id"
      :value="value"
      inputmode="numeric"
      autocomplete="off"
      maxlength="4"
      @change="commit"
      @focus="($event.target as HTMLInputElement).select()"
    />
    <button
      type="button"
      :aria-label="`Aumentar: ${label}`"
      :disabled="value >= max"
      @click="set(value + 1)"
    >
      <PlusIcon :size="18" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.number-field {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}
.number-field button {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
}
.number-field button:disabled {
  opacity: 0.4;
}
.number-field input {
  width: 3rem;
  height: 2.75rem;
  border: 0;
  background: transparent;
  font-size: 1rem;
  font-weight: 700;
  text-align: center;
}
</style>
