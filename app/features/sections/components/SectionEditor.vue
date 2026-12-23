<script setup lang="ts">
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from '@lucide/vue'
import {
  describeSection,
  MAX_CUSTOM_SECTIONS,
  MAX_TITLE,
  moveSection,
  type EditableSection,
} from '../sections'

const sections = defineModel<EditableSection[]>({ required: true })
defineSlots<{ icon?: (props: { section: EditableSection }) => unknown }>()

const announcement = ref('')
const list = useTemplateRef<HTMLElement>('list')
const newTitle = ref('')
const newSearch = ref('')
const customCount = computed(() => sections.value.filter((item) => item.tipo === 'BUSCA').length)
const allIcons = computed(() => sections.value.every((section) => section.icone))

function change(index: number, values: Partial<EditableSection>) {
  sections.value = sections.value.map((section, at) =>
    at === index ? { ...section, ...values } : section,
  )
}
async function move(index: number, step: -1 | 1) {
  const section = sections.value[index]
  if (!section) return
  sections.value = moveSection(sections.value, index, step)
  announcement.value = `${section.titulo} agora é a ${index + step + 1}ª seção.`
  await nextTick()
  // A linha mudou de lugar: o foco vai junto. Na ponta, o botão usado apaga e vale o outro.
  const row = list.value?.children[index + step]
  const buttons = [...(row?.querySelectorAll<HTMLButtonElement>('[data-move]') ?? [])]
  const same = buttons.find((button) => button.dataset.move === String(step))
  ;(same?.disabled ? buttons.find((button) => !button.disabled) : same)?.focus()
}
function remove(index: number) {
  announcement.value = `${sections.value[index]?.titulo} removida.`
  sections.value = sections.value.filter((_, at) => at !== index)
}
function toggleAllIcons() {
  const icone = !allIcons.value
  sections.value = sections.value.map((section) => ({ ...section, icone }))
}
function add() {
  if (!newTitle.value.trim() || !newSearch.value.trim()) return
  // Entra em primeiro: quem cria uma seção quer que ela apareça.
  sections.value = [
    {
      id: `nova-${Date.now()}`,
      tipo: 'BUSCA',
      titulo: newTitle.value.trim(),
      busca: newSearch.value.trim(),
      ativo: true,
      icone: true,
    },
    ...sections.value,
  ]
  announcement.value = `${newTitle.value.trim()} adicionada no alto da lista.`
  newTitle.value = ''
  newSearch.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
    <div class="flex justify-end">
      <UiButton size="sm" variant="outline" @click="toggleAllIcons">{{
        allIcons ? 'Desligar todos os ícones' : 'Ligar todos os ícones'
      }}</UiButton>
    </div>
    <ol ref="list" class="divide-y divide-[var(--color-border)]" data-testid="secoes">
      <li
        v-for="(section, index) in sections"
        :key="section.id"
        class="space-y-1 py-3"
        :data-off="!section.ativo || undefined"
      >
        <div class="flex items-center gap-3">
          <!-- A área de toque é maior que o interruptor. -->
          <label class="grid size-11 flex-none place-items-center">
            <UiSwitch
              :model-value="section.ativo"
              :aria-label="`Mostrar ${section.titulo}`"
              @update:model-value="change(index, { ativo: $event })"
            />
          </label>
          <UiInput
            :model-value="section.titulo"
            :maxlength="MAX_TITLE"
            :aria-label="`Nome da ${index + 1}ª seção`"
            @update:model-value="change(index, { titulo: String($event ?? '') })"
          />
        </div>
        <p class="break-words pl-14 text-xs text-[var(--color-muted)]">
          {{ describeSection(section) }}
        </p>
        <div class="flex flex-wrap items-center gap-x-1 pl-12">
          <slot name="icon" :section="section" />
          <label class="mr-auto flex min-h-11 items-center gap-2 px-2 text-sm font-bold">
            <input
              type="checkbox"
              class="size-5 accent-[var(--color-primary)]"
              :checked="section.icone"
              :aria-label="`Ícone de ${section.titulo}`"
              @change="change(index, { icone: ($event.target as HTMLInputElement).checked })"
            />Ícone
          </label>
          <UiButton
            v-if="section.tipo === 'BUSCA'"
            size="icon"
            variant="ghost"
            :aria-label="`Remover ${section.titulo}`"
            @click="remove(index)"
            ><Trash2Icon :size="17"
          /></UiButton>
          <UiButton
            size="icon"
            variant="ghost"
            data-move="-1"
            :disabled="index === 0"
            :aria-label="`Subir ${section.titulo}`"
            @click="move(index, -1)"
            ><ArrowUpIcon :size="18"
          /></UiButton>
          <UiButton
            size="icon"
            variant="ghost"
            data-move="1"
            :disabled="index === sections.length - 1"
            :aria-label="`Descer ${section.titulo}`"
            @click="move(index, 1)"
            ><ArrowDownIcon :size="18"
          /></UiButton>
        </div>
      </li>
    </ol>
    <fieldset
      class="space-y-3 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-4"
      :disabled="customCount >= MAX_CUSTOM_SECTIONS"
    >
      <legend class="sr-only">Nova seção</legend>
      <div>
        <p class="font-bold" aria-hidden="true">Nova seção</p>
        <p class="mt-1 text-xs text-[var(--color-muted)]">
          Mostra o que a busca da loja acha. Serve para uma marca ou campanha.
        </p>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="block text-sm font-bold"
          >Nome da seção<UiInput
            v-model="newTitle"
            class="mt-1"
            :maxlength="MAX_TITLE"
            placeholder="Natal Neugebauer"
            @keydown.enter.prevent="add"
        /></label>
        <label class="block text-sm font-bold"
          >O que procurar<UiInput
            v-model="newSearch"
            class="mt-1"
            maxlength="100"
            placeholder="neugebauer"
            @keydown.enter.prevent="add"
        /></label>
      </div>
      <UiButton
        variant="outline"
        class="w-full sm:w-auto"
        :disabled="!newTitle.trim() || !newSearch.trim() || customCount >= MAX_CUSTOM_SECTIONS"
        @click="add"
        ><PlusIcon :size="17" aria-hidden="true" />Adicionar seção</UiButton
      >
    </fieldset>
  </div>
</template>
