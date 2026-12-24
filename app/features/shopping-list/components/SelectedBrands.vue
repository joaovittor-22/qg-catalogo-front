<script setup lang="ts">
import { XIcon } from '@lucide/vue'

/** As marcas escolhidas, em até duas linhas; o que não couber aparece em "Ver todas". */
const brands = defineModel<string[]>({ required: true })
const MAX_ROWS = 2
const list = useTemplateRef<HTMLUListElement>('list')
const expanded = ref(false)
const fitting = ref(Infinity)
const hidden = computed(() => Math.max(0, brands.value.length - fitting.value))

async function measure() {
  await nextTick()
  const chips = [...(list.value?.children ?? [])] as HTMLElement[]
  const rows = [...new Set(chips.map((chip) => chip.offsetTop))]
  const limit = rows[MAX_ROWS]
  fitting.value =
    limit === undefined ? Infinity : chips.filter((chip) => chip.offsetTop < limit).length
}
useResizeObserver(list, measure)
watch(brands, measure, { deep: true, immediate: true })
</script>

<template>
  <div v-if="brands.length">
    <ul
      ref="list"
      class="relative flex flex-wrap gap-2 overflow-hidden"
      :class="{ 'max-h-[6rem]': !expanded }"
      aria-label="Marcas selecionadas"
    >
      <li
        v-for="(brand, index) in brands"
        :key="brand"
        class="max-w-full"
        :class="{ invisible: !expanded && index >= fitting }"
      >
        <button
          type="button"
          class="flex min-h-11 max-w-full items-center gap-1.5 rounded-full border-[1.5px] border-[var(--color-primary)] bg-[var(--color-secondary)] px-3 text-sm font-semibold text-[var(--color-primary)]"
          :aria-label="`Tirar ${brand}`"
          @click="brands = brands.filter((item) => item !== brand)"
        >
          <span class="truncate">{{ brand }}</span
          ><XIcon :size="16" class="flex-none" aria-hidden="true" />
        </button>
      </li>
    </ul>
    <button
      v-if="hidden"
      type="button"
      class="min-h-11 text-sm font-bold text-[var(--color-primary)] underline underline-offset-4"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? 'Mostrar menos' : `Ver todas (${brands.length})` }}
    </button>
  </div>
</template>
