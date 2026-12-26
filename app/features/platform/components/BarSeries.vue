<script setup lang="ts">
import type { Bar } from '../series'

/** Uma série no tempo, em barras. Passe o ponteiro, toque ou use as setas para ler cada valor. */
const props = defineProps<{
  title: string
  bars: Bar[]
  format?: (value: number) => string
  /** O topo da escala; sem ele, a maior barra. */
  max?: number
}>()

const show = (value: number) => props.format?.(value) ?? value.toLocaleString('pt-BR')
const top = computed(() => props.max ?? Math.max(1, ...props.bars.map((bar) => bar.value)))
const picked = ref<number>()
const bar = computed(() => (picked.value === undefined ? undefined : props.bars[picked.value]))
const peak = computed(() => Math.max(0, ...props.bars.map((item) => item.value)))
watch(
  () => props.bars,
  () => (picked.value = undefined),
)

function pick(event: PointerEvent) {
  const area = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const index = Math.floor(((event.clientX - area.left) / area.width) * props.bars.length)
  picked.value = Math.min(Math.max(index, 0), props.bars.length - 1)
}
function move(step: number) {
  const next = picked.value === undefined ? props.bars.length - 1 : picked.value + step
  picked.value = Math.min(Math.max(next, 0), props.bars.length - 1)
}
</script>

<template>
  <figure>
    <figcaption class="flex flex-wrap items-baseline justify-between gap-x-3">
      <span class="font-bold">{{ title }}</span>
      <span class="text-sm text-[var(--color-muted)]" aria-live="polite">
        <template v-if="bar"
          >{{ bar.label }}:
          <strong class="text-[var(--color-foreground)]">{{ show(bar.value) }}</strong></template
        >
        <template v-else-if="bars.length">pico de {{ show(peak) }}</template>
      </span>
    </figcaption>
    <p v-if="!bars.length" class="mt-4 text-sm text-[var(--color-muted)]">Ainda sem dados.</p>
    <template v-else>
      <div
        class="chart mt-3"
        role="group"
        tabindex="0"
        :aria-label="`${title}: gráfico de barras. Use as setas para ler cada valor.`"
        @pointermove="pick"
        @pointerdown="pick"
        @pointerleave="picked = undefined"
        @blur="picked = undefined"
        @keydown.left.prevent="move(-1)"
        @keydown.right.prevent="move(1)"
      >
        <span
          v-for="(item, index) in bars"
          :key="item.label + index"
          class="column"
          :data-picked="picked === index || undefined"
          ><span
            class="bar"
            :data-empty="!item.value || undefined"
            :style="{ height: `${Math.min(100, (item.value / top) * 100)}%` }"
        /></span>
      </div>
      <div class="mt-1 flex justify-between text-xs text-[var(--color-muted)]" aria-hidden="true">
        <span>{{ bars[0]?.label }}</span
        ><span>{{ bars.at(-1)?.label }}</span>
      </div>
      <details class="mt-2 text-sm">
        <summary class="min-h-11 cursor-pointer content-center text-[var(--color-muted)]">
          Ver em tabela
        </summary>
        <div class="max-h-64 overflow-y-auto">
          <table class="w-full tabular-nums">
            <tbody>
              <tr
                v-for="(item, index) in bars"
                :key="item.label + index"
                class="border-t border-[var(--color-border)]"
              >
                <th scope="row" class="py-1.5 text-left font-normal">{{ item.label }}</th>
                <td class="py-1.5 text-right font-semibold">{{ show(item.value) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </template>
  </figure>
</template>

<style scoped>
.chart {
  display: flex;
  height: 9rem;
  border-bottom: 1px solid var(--color-border);
  touch-action: pan-y;
}
.column {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: flex-end;
  justify-content: center;
  padding: 0 min(1px, 10%);
}
.column[data-picked] {
  background: var(--color-secondary);
}
.bar {
  width: 100%;
  max-width: 1.5rem;
  min-height: 2px;
  border-radius: 4px 4px 0 0;
  background: var(--color-primary);
}
.bar[data-empty] {
  min-height: 0;
}
</style>
