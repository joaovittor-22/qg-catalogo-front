<script setup lang="ts">
import { parseLegalText, type Block, type Inline } from '../markdown'

const props = defineProps<{ text: string }>()
const blocks = computed(() => parseLegalText(props.text))

function listItems(block: Block): Inline[][] {
  return 'items' in block ? block.items : []
}

function key(part: Inline, index: number) {
  return `${index}-${part.text}`
}
</script>

<template>
  <div class="space-y-3 text-sm leading-relaxed" data-testid="texto-legal">
    <template v-for="(block, i) in blocks" :key="i">
      <h2
        v-if="block.type === 'h2'"
        class="pt-3 font-[var(--font-display)] text-lg font-bold text-[var(--color-foreground)]"
      >
        <template v-for="(part, j) in block.inline" :key="key(part, j)">{{ part.text }}</template>
      </h2>
      <h3 v-else-if="block.type === 'h3'" class="pt-2 font-bold">
        <template v-for="(part, j) in block.inline" :key="key(part, j)">{{ part.text }}</template>
      </h3>
      <p v-else-if="block.type === 'p'">
        <template v-for="(part, j) in block.inline" :key="key(part, j)"
          ><mark
            v-if="part.placeholder"
            class="rounded bg-[color-mix(in_srgb,var(--color-warning,#c27a00),white_78%)] px-1"
            >{{ part.text }}</mark
          ><strong v-else-if="part.bold">{{ part.text }}</strong
          ><template v-else>{{ part.text }}</template></template
        >
      </p>
      <component
        :is="block.type"
        v-else
        class="space-y-1.5 pl-5"
        :class="block.type === 'ul' ? 'list-disc' : 'list-decimal'"
      >
        <li v-for="(item, k) in listItems(block)" :key="k">
          <template v-for="(part, j) in item" :key="key(part, j)"
            ><mark
              v-if="part.placeholder"
              class="rounded bg-[color-mix(in_srgb,var(--color-warning,#c27a00),white_78%)] px-1"
              >{{ part.text }}</mark
            ><strong v-else-if="part.bold">{{ part.text }}</strong
            ><template v-else>{{ part.text }}</template></template
          >
        </li>
      </component>
    </template>
  </div>
</template>
