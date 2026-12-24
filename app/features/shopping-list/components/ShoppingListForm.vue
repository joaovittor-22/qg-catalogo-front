<script setup lang="ts">
import { CheckIcon, PlusIcon, ShoppingBasketIcon } from '@lucide/vue'
import {
  FOCUS_OPTIONS,
  listFormError,
  MAX_DURATION,
  MAX_PEOPLE,
  PART_OPTIONS,
  PRIORITY_OPTIONS,
  type ListForm,
} from '../shopping-list'
import BrandPicker from './BrandPicker.vue'
import NumberField from './NumberField.vue'
import OptionCards from './OptionCards.vue'
import SelectedBrands from './SelectedBrands.vue'

const form = defineModel<ListForm>({ required: true })
defineProps<{ storeSlug: string; busy: boolean; error?: string; hasKnown: boolean }>()
const emit = defineEmits<{ submit: [] }>()
const invalid = ref<string>()
const choosingBrands = ref(false)

const allParts = computed(() => form.value.parts.length === PART_OPTIONS.length)
function toggleAll() {
  form.value.parts = allParts.value ? [] : PART_OPTIONS.map((part) => part.value)
}
watch(
  () => form.value.unit,
  (unit) => {
    form.value.duration = Math.min(form.value.duration, MAX_DURATION[unit])
  },
)
function submit() {
  invalid.value = listFormError(form.value)
  if (!invalid.value) emit('submit')
}
</script>

<template>
  <form class="grid gap-7" novalidate @submit.prevent="submit">
    <div class="grid gap-5 sm:grid-cols-2">
      <div>
        <label for="lista-duracao" class="mb-2 block font-bold">Quanto tempo precisa durar?</label>
        <div class="flex flex-wrap items-center gap-2">
          <NumberField
            id="lista-duracao"
            v-model="form.duration"
            label="duração"
            :max="MAX_DURATION[form.unit]"
          />
          <fieldset class="units">
            <legend class="sr-only">Dias ou semanas</legend>
            <label v-for="unit in ['dias', 'semanas'] as const" :key="unit">
              <input v-model="form.unit" type="radio" name="lista-unidade" :value="unit" />
              <span>{{ form.duration === 1 ? unit.slice(0, -1) : unit }}</span>
            </label>
          </fieldset>
        </div>
      </div>
      <div>
        <label for="lista-pessoas" class="mb-2 block font-bold">Para quantas pessoas?</label>
        <NumberField id="lista-pessoas" v-model="form.people" label="pessoas" :max="MAX_PEOPLE" />
      </div>
    </div>

    <OptionCards
      v-model="form.focus"
      legend="Qual o foco?"
      name="lista-foco"
      :options="FOCUS_OPTIONS"
    />
    <OptionCards
      v-model="form.priority"
      legend="O que priorizar?"
      name="lista-prioridade"
      :options="PRIORITY_OPTIONS"
    />

    <fieldset>
      <legend class="mb-2 font-bold">O que entra na lista?</legend>
      <div class="flex flex-wrap gap-2">
        <label v-for="part in PART_OPTIONS" :key="part.value" class="chip">
          <input v-model="form.parts" type="checkbox" class="sr-only" :value="part.value" />
          <CheckIcon :size="16" aria-hidden="true" class="chip-check" />
          {{ part.label }}
        </label>
        <button type="button" class="chip-all" @click="toggleAll">
          {{ allParts ? 'Desmarcar todas' : 'Marcar todas' }}
        </button>
      </div>
    </fieldset>

    <div class="grid gap-5 sm:grid-cols-2">
      <div>
        <h2 class="mb-2 font-bold">Marcas preferidas <span class="optional">opcional</span></h2>
        <SelectedBrands v-model="form.brands" class="mb-2" />
        <UiButton variant="outline" @click="choosingBrands = true">
          <PlusIcon :size="18" aria-hidden="true" />{{
            form.brands.length ? 'Adicionar ou tirar marcas' : 'Escolher marcas'
          }}
        </UiButton>
        <BrandPicker v-model="form.brands" v-model:open="choosingBrands" :store-slug="storeSlug" />
      </div>
      <div>
        <label for="lista-orcamento" class="mb-2 block font-bold"
          >Quanto quer gastar, no máximo? <span class="optional">opcional</span></label
        >
        <UiInput
          id="lista-orcamento"
          v-model="form.budget"
          mask="currency"
          placeholder="Sem limite"
        />
      </div>
    </div>

    <label v-if="hasKnown" class="flex cursor-pointer items-center gap-3">
      <input v-model="form.useKnown" type="checkbox" class="known-check" />
      <span>
        <strong class="block">Dar preferência ao que já comprei</strong>
        <span class="text-sm text-[var(--color-muted)]"
          >Usa os produtos das suas listas salvas e pedidos anteriores</span
        >
      </span>
    </label>

    <p class="text-sm text-[var(--color-muted)]">
      É uma sugestão pelo consumo comum de uma casa, não uma orientação nutricional. Confira os
      rótulos se alguém tem alergia ou restrição.
    </p>

    <div class="grid gap-3">
      <p v-if="invalid || error" class="text-sm text-[var(--color-danger)]" role="alert">
        {{ invalid ?? error }}
      </p>
      <UiButton type="submit" size="lg" class="w-full" :disabled="busy">
        <ShoppingBasketIcon :size="20" aria-hidden="true" />
        {{ busy ? 'Montando…' : 'Montar e ir para o carrinho' }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.units {
  display: flex;
  gap: 0.25rem;
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
  padding: 0.25rem;
}
.units label {
  position: relative;
  cursor: pointer;
}
.units input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.units span {
  display: grid;
  min-height: 2.75rem;
  place-items: center;
  border-radius: var(--radius-sm);
  padding: 0 var(--space-3);
  font-size: var(--text-sm);
  font-weight: 650;
}
.units input:checked + span {
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}
.units input:focus-visible + span,
.chip:has(input:focus-visible) {
  outline: 3px solid color-mix(in srgb, var(--color-primary), transparent 55%);
  outline-offset: 2px;
}
.chip,
.chip-all {
  position: relative;
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.35rem;
  border-radius: var(--radius-full);
  padding: 0 var(--space-4);
  font-size: var(--text-sm);
  font-weight: 650;
}
.chip {
  cursor: pointer;
  border: 1.5px solid var(--color-border);
  background: var(--color-surface);
}
.chip-check {
  display: none;
}
.chip:has(input:checked) {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-secondary);
}
.chip:has(input:checked) .chip-check {
  display: block;
}
.chip-all {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.known-check {
  width: 1.5rem;
  height: 1.5rem;
  flex: none;
  margin: 0.6rem;
  accent-color: var(--color-primary);
}
.optional {
  color: var(--color-muted);
  font-size: 0.78rem;
  font-weight: 500;
}
</style>
