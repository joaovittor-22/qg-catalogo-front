<script setup lang="ts">
import { SearchIcon, UtensilsIcon } from '@lucide/vue'
import { isFractional, measureOf, priceSuffix } from '../../products/utils/measure'
import { suggestViewed } from '../../viewed-products/viewed-products'
import type { Product } from '../types'

/**
 * A busca da loja. Digitando, aparecem só os produtos que a pessoa já viu, sem chamar o servidor; a
 * loja inteira é procurada quando ela aperta Enter.
 */
const props = defineProps<{
  viewed: Product[]
  /** A busca que está na tela. */
  submitted: string
  busy: boolean
}>()
const text = defineModel<string>({ required: true })
const emit = defineEmits<{ search: [text: string]; select: [product: Product]; focus: [] }>()

const form = useTemplateRef<HTMLFormElement>('form')
const focused = ref(false)
const dismissed = ref(false)
const typed = computed(() => text.value.trim())
const suggestions = computed(() => suggestViewed(props.viewed, typed.value))
const open = computed(
  () => focused.value && !dismissed.value && !!typed.value && typed.value !== props.submitted,
)
const photo = usePhoto()
watch(text, () => {
  dismissed.value = false
})

/** No celular, o teclado cobriria os resultados. */
function hideKeyboard() {
  if (!window.matchMedia('(pointer: coarse)').matches) return
  form.value?.querySelector('input')?.blur()
}
function submit() {
  dismissed.value = true
  emit('search', typed.value)
  hideKeyboard()
}
function choose(product: Product) {
  dismissed.value = true
  hideKeyboard()
  emit('select', product)
}
function onFocus() {
  if (!focused.value) emit('focus')
  focused.value = true
}
function onBlur(event: FocusEvent) {
  const next = event.relatedTarget
  if (!(next instanceof Node && form.value?.contains(next))) focused.value = false
}
/** Setas andam entre o campo e as sugestões. */
function move(event: KeyboardEvent, step: 1 | -1) {
  if (!open.value) return
  event.preventDefault()
  const stops = [...(form.value?.querySelectorAll<HTMLElement>('input, [data-suggestion]') ?? [])]
  const at = stops.findIndex((stop) => stop === document.activeElement)
  stops[(at + step + stops.length) % stops.length]?.focus()
}
function close(event: KeyboardEvent) {
  if (!open.value) return
  event.preventDefault()
  form.value?.querySelector('input')?.focus()
  dismissed.value = true
}
</script>

<template>
  <form
    ref="form"
    role="search"
    class="relative"
    @submit.prevent="submit"
    @focusin="onFocus"
    @focusout="onBlur"
    @keydown.down="move($event, 1)"
    @keydown.up="move($event, -1)"
    @keydown.esc="close"
  >
    <SearchInput
      v-model="text"
      placeholder="O que você procura hoje?"
      :busy="busy"
      :input-attrs="{ enterkeyhint: 'search', autocomplete: 'off' }"
    />
    <!-- Sem o mousedown, tocar numa sugestão tiraria o foco do campo e a fecharia antes do toque. -->
    <div
      v-if="open"
      class="absolute inset-x-0 top-full z-[var(--z-dropdown)] mt-2 max-h-[min(26rem,55dvh)] overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]"
      data-testid="sugestoes"
      @mousedown.prevent
    >
      <template v-if="suggestions.length">
        <p id="ja-vistos" class="px-4 pt-3 text-xs font-bold text-[var(--color-muted)]">
          Você já viu
        </p>
        <ul aria-labelledby="ja-vistos">
          <li v-for="product in suggestions" :key="product.id">
            <button type="button" class="suggestion" data-suggestion @click="choose(product)">
              <span class="picture">
                <img
                  v-if="product.fotoUrl"
                  :src="photo(product.fotoUrl, 'p')"
                  alt=""
                  width="40"
                  height="40"
                  decoding="async"
                />
                <UtensilsIcon v-else :size="18" aria-hidden="true" />
              </span>
              <span class="min-w-0 flex-1 break-words">{{ product.nome }}</span>
              <strong class="flex-none"
                ><MoneyDisplay :value="product.precoEfetivo ?? product.preco ?? 0" /><span
                  v-if="isFractional(measureOf(product))"
                  class="text-xs font-semibold"
                  >{{ priceSuffix(measureOf(product)) }}</span
                ></strong
              >
            </button>
          </li>
        </ul>
      </template>
      <button
        type="submit"
        class="suggestion font-bold text-[var(--color-primary)]"
        :class="{ 'border-t border-[var(--color-border)]': suggestions.length }"
        data-suggestion
      >
        <span class="picture"><SearchIcon :size="18" aria-hidden="true" /></span>
        <span class="min-w-0 flex-1 break-words">Buscar “{{ typed }}” na loja</span>
        <kbd class="enter" aria-hidden="true">Enter</kbd>
      </button>
    </div>
    <p class="sr-only" role="status">
      {{
        open && suggestions.length
          ? `${suggestions.length} já vistos. Enter busca na loja inteira.`
          : ''
      }}
    </p>
  </form>
</template>

<style scoped>
.suggestion {
  display: flex;
  width: 100%;
  min-height: 3.25rem;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  text-align: left;
  font-size: 0.875rem;
}
.suggestion:hover,
.suggestion:focus-visible {
  background: var(--color-secondary);
}
.suggestion:focus-visible {
  outline-offset: -3px;
}
.picture {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  flex: none;
  place-items: center;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
  color: var(--color-primary);
}
.picture img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.enter {
  flex: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm, 0.375rem);
  padding: 0.125rem 0.375rem;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-muted);
}
/* No celular, a tecla é a do teclado da tela. */
@media (pointer: coarse) {
  .enter {
    display: none;
  }
}
</style>
