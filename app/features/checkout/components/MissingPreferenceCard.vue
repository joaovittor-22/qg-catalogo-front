<script setup lang="ts">
import type { CartLine, MissingPreference } from '../../cart/types'
import type { Substitute } from '../../storefront/types'
import { lineTotal } from '../../cart/utils/cart'
import { describeItem } from '../../products/utils/measure'
import SubstitutePicker from './SubstitutePicker.vue'

defineProps<{
  line: CartLine
  /** Quanto há deste produto na sacola, somando as outras linhas dele. */
  ofProduct: number
  substitutes: Substitute[]
}>()
const emit = defineEmits<{
  change: [payload: { preference: MissingPreference; substitute?: { id: number; name: string } }]
}>()

function choose(preference: MissingPreference) {
  emit('change', { preference })
}

function chooseSubstitute(substitute: Substitute) {
  if (substitute.produtoId === undefined) return
  emit('change', {
    preference: 'substituir',
    substitute: { id: substitute.produtoId, name: substitute.nome ?? 'Substituto' },
  })
}
</script>

<template>
  <article
    class="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
  >
    <div class="flex justify-between gap-3">
      <div class="min-w-0">
        <h3 class="break-words font-semibold">
          {{ describeItem(line.quantity, line.name, line.measure) }}
        </h3>
        <p class="mt-1 text-xs text-[var(--color-muted)]">Se este item não estiver disponível:</p>
      </div>
      <MoneyDisplay class="shrink-0 text-sm font-bold" :value="lineTotal(line, ofProduct)" />
    </div>
    <label
      v-if="!line.refundOnly && substitutes.length"
      class="choice-card"
      :data-selected="line.missingPreference === 'substituir'"
      ><input
        type="radio"
        :name="`missing-${line.lineId}`"
        value="substituir"
        :checked="line.missingPreference === 'substituir'"
        @change="choose('substituir')"
      /><span
        ><strong>Substituir por</strong
        ><span class="block text-xs text-[var(--color-muted)]"
          >Busque outro produto desta categoria</span
        ></span
      ></label
    >
    <SubstitutePicker
      v-if="!line.refundOnly && substitutes.length && line.missingPreference === 'substituir'"
      :item-name="line.name"
      :options="substitutes"
      :selected-id="line.substituteProductId"
      @select="chooseSubstitute"
      @similar="choose('similar')"
    />
    <label
      v-if="!line.refundOnly"
      class="choice-card"
      :data-selected="line.missingPreference === 'similar'"
      ><input
        type="radio"
        :name="`missing-${line.lineId}`"
        value="similar"
        :checked="line.missingPreference === 'similar'"
        @change="choose('similar')"
      /><span
        ><strong>Produto similar, de qualquer marca</strong
        ><span class="block text-xs text-[var(--color-muted)]"
          >A loja escolhe um parecido, sem preferência de marca</span
        ></span
      ></label
    >
    <label class="choice-card" :data-selected="line.missingPreference === 'reembolsar'"
      ><input
        type="radio"
        :name="`missing-${line.lineId}`"
        value="reembolsar"
        :checked="line.missingPreference === 'reembolsar'"
        @change="choose('reembolsar')"
      /><span
        ><strong>Retirar da lista</strong
        ><span class="block text-xs text-[var(--color-muted)]">{{
          line.refundOnly
            ? 'Este item não tem substituto. Se faltar, não é incluído no total'
            : 'Se faltar, o item não é incluído no total'
        }}</span></span
      ></label
    >
  </article>
</template>

<style scoped>
.choice-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  min-height: 3.75rem;
  margin-top: var(--space-3);
  cursor: pointer;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
}
.choice-card[data-selected='true'] {
  border-color: var(--color-primary);
  background: var(--color-secondary);
  box-shadow: 0 0 0 1px var(--color-primary);
}
.choice-card input {
  width: 1.25rem;
  height: 1.25rem;
  flex: none;
  margin-top: 0.15rem;
  accent-color: var(--color-primary);
}
</style>
