<script setup lang="ts">
import { formatCurrency } from '~/utils/currency'
import { describeItem, measureOf, priceLabel } from '../../products/utils/measure'
import { describePreference } from '../../cart/utils/preference'
import { isFound, type Mark, type ReviewItem, type ReviewStatus } from '../utils/review'

const props = defineProps<{
  item: ReviewItem
  mark: Mark
  /** Preço que este produto teve no último pedido conferido hoje neste aparelho. */
  suggestedPrice?: number
  invalid?: boolean
}>()
const emit = defineEmits<{ change: [mark: Mark] }>()

const name = `item-${props.item.id}`
const measure = computed(() => measureOf(props.item))
const options = computed(() => {
  const list: Array<{ value: ReviewStatus; label: string; hint?: string }> = [
    { value: 'encontrado', label: 'Encontrado' },
  ]
  if (props.item.substitutoNome)
    list.push({
      value: 'substituto',
      label: 'Encontrado o substituto',
      hint: props.item.substitutoNome,
    })
  if (props.item.preferenciaFalta === 'similar')
    list.push({
      value: 'similar',
      label: 'Encontrado um similar',
      hint: 'Um parecido, de qualquer marca',
    })
  list.push({
    value: 'nao_encontrado',
    label: 'Não encontrado',
    hint: 'O item não é incluído no total',
  })
  return list
})

function choose(status: ReviewStatus) {
  // O preço era do outro produto: não acompanha a troca.
  emit('change', { status })
}
</script>

<template>
  <UiCard :data-item="item.id" :class="invalid ? 'border-[var(--color-danger)]' : ''">
    <fieldset>
      <legend class="break-words text-base font-bold">
        {{ describeItem(item.qtd ?? 1, item.nome ?? '', measure) }}
      </legend>
      <p v-if="item.adicionais?.length" class="mt-1 text-sm text-[var(--color-muted)]">
        Com {{ item.adicionais.join(', ') }}
      </p>
      <p v-if="item.observacao" class="mt-1 break-words text-sm">Obs.: {{ item.observacao }}</p>
      <p class="mt-1 text-sm text-[var(--color-muted)]">
        Se faltar:
        {{ describePreference(item.preferenciaFalta, item.substitutoNome) }}
      </p>
      <label
        v-for="option in options"
        :key="option.value"
        class="choice"
        :data-selected="mark.status === option.value"
        :data-tone="option.value === 'nao_encontrado' ? 'danger' : undefined"
        ><input
          type="radio"
          :name="name"
          :value="option.value"
          :checked="mark.status === option.value"
          @change="choose(option.value)"
        /><span class="min-w-0"
          ><strong>{{ option.label }}</strong
          ><span v-if="option.hint" class="block break-words text-xs text-[var(--color-muted)]">{{
            option.hint
          }}</span></span
        ></label
      >
    </fieldset>
    <div v-if="isFound(mark)" class="mt-3">
      <label class="text-sm font-bold" :for="`${name}-price`"
        >{{ priceLabel(measure) }} (opcional)</label
      >
      <div class="mt-1 flex flex-wrap items-center gap-2">
        <UiInput
          :id="`${name}-price`"
          class="w-36"
          mask="currency"
          placeholder="R$ 0,00"
          autocomplete="off"
          :model-value="mark.price ?? ''"
          @update:model-value="
            emit('change', { status: mark.status, price: Number($event) || undefined })
          "
        /><UiButton
          v-if="suggestedPrice && suggestedPrice !== mark.price"
          size="sm"
          variant="secondary"
          class="min-h-11"
          @click="emit('change', { status: mark.status, price: suggestedPrice })"
          >Usar {{ formatCurrency(suggestedPrice) }}</UiButton
        >
      </div>
      <p
        v-if="suggestedPrice && suggestedPrice !== mark.price"
        class="mt-1 text-xs text-[var(--color-muted)]"
      >
        Preço que você informou hoje em outro pedido.
      </p>
    </div>
  </UiCard>
</template>

<style scoped>
.choice {
  display: flex;
  min-height: 3rem;
  margin-top: var(--space-2);
  align-items: center;
  gap: var(--space-3);
  cursor: pointer;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
}
.choice[data-selected='true'] {
  border-color: var(--color-primary);
  background: var(--color-secondary);
  box-shadow: 0 0 0 1px var(--color-primary);
}
.choice[data-selected='true'][data-tone='danger'] {
  border-color: var(--color-danger);
  background: color-mix(in srgb, var(--color-danger), white 92%);
  box-shadow: 0 0 0 1px var(--color-danger);
}
.choice input {
  width: 1.25rem;
  height: 1.25rem;
  flex: none;
  accent-color: var(--color-primary);
}
.choice[data-tone='danger'] input {
  accent-color: var(--color-danger);
}
</style>
