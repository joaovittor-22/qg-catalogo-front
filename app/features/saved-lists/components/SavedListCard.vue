<script setup lang="ts">
import {
  ChevronDownIcon,
  FileDownIcon,
  ReceiptTextIcon,
  BookmarkIcon,
  Trash2Icon,
} from '@lucide/vue'
import { lineTotal, productQuantity } from '../../cart/utils/cart'
import { describeItem } from '../../products/utils/measure'
import type { CurrentList, SavedList } from '../saved-lists'

/** `current` chega quando a lista é aberta: os produtos com o preço de hoje. */
const props = defineProps<{
  list: SavedList
  current?: CurrentList
  busy: boolean
  /** Com uma lista só, não há o que escolher para exportar. */
  selectable: boolean
  error?: string
}>()
const emit = defineEmits<{ open: []; use: []; remove: []; export: [] }>()
/** Marcada para exportar junto com outras. */
const selected = defineModel<boolean>('selected', { default: false })
const expanded = ref(false)
const count = computed(() => props.list.lines.length)
const date = computed(() => new Date(props.list.savedAt).toLocaleDateString('pt-BR'))
function toggle() {
  expanded.value = !expanded.value
  if (expanded.value) emit('open')
}
</script>

<template>
  <article
    class="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
    data-testid="lista-salva"
  >
    <div class="flex items-start gap-3">
      <span
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
      >
        <component
          :is="list.source === 'pedido' ? ReceiptTextIcon : BookmarkIcon"
          :size="20"
          aria-hidden="true"
        />
      </span>
      <div class="min-w-0 flex-1">
        <h2 class="break-words font-bold">{{ list.name }}</h2>
        <p class="text-sm text-[var(--color-muted)]">
          {{ count }} {{ count === 1 ? 'produto' : 'produtos' }} · {{ date }}
        </p>
      </div>
      <UiCheckbox
        v-if="selectable"
        v-model="selected"
        class="flex-none"
        :aria-label="`Selecionar ${list.name} para exportar`"
      />
      <ConfirmDialog
        :title="list.source === 'pedido' ? 'Apagar do histórico?' : 'Apagar esta lista?'"
        :description="
          list.source === 'pedido'
            ? `“${list.name}” sai do seu histórico neste aparelho. Na loja, o pedido não muda.`
            : `“${list.name}” sai deste aparelho. O carrinho e os pedidos não mudam.`
        "
        @confirm="$emit('remove')"
      >
        <template #trigger>
          <button
            type="button"
            class="grid size-11 flex-none place-items-center rounded-full text-[var(--color-danger)]"
            :aria-label="`Apagar ${list.name}`"
          >
            <Trash2Icon :size="18" aria-hidden="true" />
          </button>
        </template>
      </ConfirmDialog>
    </div>

    <div
      v-if="expanded"
      :id="`itens-${list.id}`"
      class="mt-3 border-t border-[var(--color-border)]"
    >
      <p v-if="!current && !error" class="py-3 text-sm" role="status">Conferindo os preços…</p>
      <template v-else-if="current">
        <ul class="divide-y divide-[var(--color-border)] text-sm">
          <li
            v-for="(item, index) in current.drafts"
            :key="index"
            class="flex justify-between gap-3 py-2"
          >
            <span class="min-w-0 break-words">{{
              describeItem(item.quantity, item.name, item.measure)
            }}</span>
            <MoneyDisplay
              class="flex-none font-semibold"
              :value="lineTotal(item, productQuantity(current.drafts, item.productId))"
            />
          </li>
          <li
            v-for="item in current.missing"
            :key="item.productId"
            class="flex justify-between gap-3 py-2 text-[var(--color-muted)]"
          >
            <span class="min-w-0 break-words line-through">{{
              item.name ?? 'Um produto do pedido'
            }}</span>
            <span class="flex-none">Fora da loja</span>
          </li>
        </ul>
        <p class="flex justify-between border-t border-[var(--color-border)] py-2 font-bold">
          <span>Total estimado hoje</span><MoneyDisplay :value="current.total" />
        </p>
        <UiButton size="sm" variant="outline" class="mt-1" @click="$emit('export')"
          ><FileDownIcon :size="18" aria-hidden="true" />Exportar CSV</UiButton
        >
      </template>
    </div>
    <p v-if="error" class="mt-2 text-sm text-[var(--color-danger)]" role="alert">{{ error }}</p>

    <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
      <button
        type="button"
        class="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--color-primary)]"
        :aria-expanded="expanded"
        :aria-controls="`itens-${list.id}`"
        @click="toggle"
      >
        <ChevronDownIcon
          :size="18"
          aria-hidden="true"
          class="transition-transform motion-reduce:transition-none"
          :class="{ 'rotate-180': expanded }"
        />{{ expanded ? 'Esconder' : 'Ver produtos' }}
      </button>
      <UiButton size="sm" :disabled="busy" @click="$emit('use')">Mandar para o carrinho</UiButton>
    </div>
  </article>
</template>
