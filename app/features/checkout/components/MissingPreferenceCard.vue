<script setup lang="ts">
import type { CartLine, MissingPreference } from '../../cart/types'
import type { Substitute } from '../../storefront/types'

const props = defineProps<{ line: CartLine; substitutes: Substitute[] }>()
const emit = defineEmits<{
  change: [payload: { preference: MissingPreference; substitute?: { id: number; name: string } }]
}>()
const substituteId = ref(props.line.substituteProductId)

function choose(preference: MissingPreference) {
  const substitute = props.substitutes.find((item) => item.produtoId === substituteId.value)
  emit('change', {
    preference,
    substitute:
      substitute?.produtoId !== undefined
        ? { id: substitute.produtoId, name: substitute.nome ?? 'Substituto' }
        : undefined,
  })
}
</script>

<template>
  <article
    class="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
  >
    <div class="flex justify-between gap-3">
      <div class="min-w-0">
        <h3 class="break-words font-semibold">{{ line.quantity }}× {{ line.name }}</h3>
        <p class="mt-1 text-xs text-[var(--color-muted)]">Se este item não estiver disponível:</p>
      </div>
      <MoneyDisplay class="shrink-0 text-sm font-bold" :value="line.unitPrice * line.quantity" />
    </div>
    <label
      v-if="substitutes.length"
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
          >Escolha uma opção sugerida pela loja</span
        ></span
      ></label
    >
    <select
      v-if="substitutes.length && line.missingPreference === 'substituir'"
      v-model="substituteId"
      class="mt-2 min-h-11 w-full max-w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-base"
      aria-label="Produto substituto"
      @change="choose('substituir')"
    >
      <option :value="undefined">Escolha o substituto</option>
      <option v-for="item in substitutes" :key="item.produtoId" :value="item.produtoId">
        {{ item.nome }} ·
        {{
          item.diferenca
            ? `${item.diferenca > 0 ? '+' : ''}${item.diferenca.toFixed(2)}`
            : 'mesmo valor'
        }}
      </option>
    </select>
    <label class="choice-card" :data-selected="line.missingPreference === 'reembolsar'"
      ><input
        type="radio"
        :name="`missing-${line.lineId}`"
        value="reembolsar"
        :checked="line.missingPreference === 'reembolsar'"
        @change="choose('reembolsar')"
      /><span
        ><strong>Reembolsar este item</strong
        ><span class="block text-xs text-[var(--color-muted)]"
          >O valor será retirado do total final</span
        ></span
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
