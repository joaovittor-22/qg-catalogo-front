<script setup lang="ts">
import { BookmarkIcon, ChevronDownIcon, XIcon } from '@lucide/vue'
import { describeItem, measureOf } from '../../products/utils/measure'
import type { ImportedList, ListImport } from '../composables/useListImport'
import { findByName, MAX_LIST_LINES, MAX_LIST_NAME, type SavedList } from '../saved-lists'
import type { SheetMatch } from '../spreadsheet'

/** O que a planilha virou: a pessoa confere cada lista, tira o que não quer e salva. */
const props = defineProps<{ imported?: ListImport; lists: SavedList[]; error?: string }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ save: [lists: ImportedList[]] }>()
const reviewed = ref<ImportedList[]>([])
watch(
  () => props.imported,
  (imported) => {
    reviewed.value = (imported?.lists ?? []).map((list) => ({
      ...list,
      // O que precisa de atenção vem antes.
      matches: [...list.matches].sort((a, b) => Number(b.doubtful) - Number(a.doubtful)),
    }))
  },
  { immediate: true },
)
const several = computed(() => reviewed.value.length > 1)
const ready = computed(() => reviewed.value.filter((list) => list.matches.length))
const nameProblem = computed(() => {
  const names = ready.value.map((list) => list.name.trim().toLowerCase())
  if (names.some((name) => !name)) return 'Toda lista precisa de um nome.'
  return new Set(names).size < names.length ? 'Duas listas estão com o mesmo nome.' : undefined
})
const doubts = (list: ImportedList) => list.matches.filter((match) => match.doubtful).length
const replaces = (list: ImportedList) => Boolean(findByName(props.lists, list.name))
function summary(list: ImportedList) {
  const found = list.matches.length
  return [
    `${found} ${found === 1 ? 'produto' : 'produtos'}`,
    doubts(list) && `${doubts(list)} para conferir`,
    list.notFound.length && `${list.notFound.length} que a loja não tem`,
  ]
    .filter(Boolean)
    .join(', ')
}
function takeOut(list: ImportedList, match: SheetMatch) {
  list.matches = list.matches.filter((other) => other !== match)
}
function submit() {
  if (ready.value.length && !nameProblem.value) emit('save', ready.value)
}
</script>

<template>
  <UiDialog
    v-model:open="open"
    :title="several ? `Confira as ${reviewed.length} listas` : 'Confira a lista'"
    description="Nada foi salvo ainda. Tire o que não for o produto certo."
  >
    <form v-if="imported" class="grid gap-3" @submit.prevent="submit">
      <p v-if="imported.leftOut" class="text-sm" role="status">
        Cada lista guarda até {{ MAX_LIST_LINES }} produtos. Linhas que ficaram de fora:
        {{ imported.leftOut }}.
      </p>
      <div class="grid max-h-[52dvh] gap-3 overflow-y-auto">
        <details
          v-for="(list, position) in reviewed"
          :key="position"
          :open="!several"
          class="group rounded-[var(--radius-md)] border border-[var(--color-border)]"
          data-testid="lista-da-planilha"
        >
          <summary class="flex min-h-11 cursor-pointer items-center gap-2 pl-3 text-sm">
            <ChevronDownIcon
              :size="18"
              aria-hidden="true"
              class="flex-none text-[var(--color-primary)] transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
            <span class="min-w-0 flex-1 break-words py-2">
              <strong class="block">{{ list.name || 'Sem nome' }}</strong>
              <span class="text-[var(--color-muted)]">{{ summary(list) }}</span>
            </span>
            <button
              v-if="several"
              type="button"
              class="grid size-11 flex-none place-items-center rounded-full text-[var(--color-muted)]"
              :aria-label="`Não importar ${list.name}`"
              @click.prevent="reviewed.splice(position, 1)"
            >
              <XIcon :size="18" aria-hidden="true" />
            </button>
          </summary>
          <div class="border-t border-[var(--color-border)] p-3">
            <label :for="`nome-da-importada-${position}`" class="mb-2 block text-sm font-bold"
              >Nome da lista</label
            >
            <UiInput
              :id="`nome-da-importada-${position}`"
              v-model="list.name"
              :maxlength="MAX_LIST_NAME"
            />
            <p v-if="replaces(list)" class="mt-2 text-sm" role="status">
              Já existe uma lista com esse nome: ela será trocada por esta.
            </p>
          </div>
          <ul
            class="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] text-sm"
          >
            <li
              v-for="(match, index) in list.matches"
              :key="index"
              class="flex items-center gap-2 py-1 pl-3"
              data-testid="produto-da-planilha"
            >
              <div class="min-w-0 flex-1 break-words py-1">
                {{
                  describeItem(match.quantity, match.product.nome ?? '', measureOf(match.product))
                }}
                <p v-if="match.doubtful" class="text-xs font-semibold text-[var(--color-warning)]">
                  Confira. Na planilha: “{{ match.row.text }}”
                </p>
              </div>
              <button
                type="button"
                class="grid size-11 flex-none place-items-center rounded-full text-[var(--color-muted)]"
                :aria-label="`Tirar ${match.product.nome}`"
                @click="takeOut(list, match)"
              >
                <XIcon :size="18" aria-hidden="true" />
              </button>
            </li>
            <li
              v-for="(row, index) in list.notFound"
              :key="`fora-${index}`"
              class="break-words px-3 py-2 text-[var(--color-muted)]"
              data-testid="fora-da-loja"
            >
              <span class="line-through">{{ row.text }}</span> · a loja não tem
            </li>
          </ul>
        </details>
      </div>
      <p v-if="nameProblem || error" class="text-sm text-[var(--color-danger)]" role="alert">
        {{ nameProblem || error }}
      </p>
      <UiButton type="submit" :disabled="!ready.length || Boolean(nameProblem)">
        <BookmarkIcon :size="18" aria-hidden="true" />{{
          ready.length > 1 ? `Salvar ${ready.length} listas` : 'Salvar lista'
        }}
      </UiButton>
    </form>
  </UiDialog>
</template>
