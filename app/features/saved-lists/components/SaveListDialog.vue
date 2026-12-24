<script setup lang="ts">
import { BookmarkIcon } from '@lucide/vue'
import { findByName, MAX_LIST_NAME, type SavedList } from '../saved-lists'

const props = defineProps<{ lists: SavedList[]; error?: string }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ save: [name: string] }>()
const name = ref('')
const replaces = computed(() => Boolean(name.value.trim() && findByName(props.lists, name.value)))
watch(open, (opened) => {
  if (opened)
    name.value = `Lista de ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`
})
function submit() {
  if (name.value.trim()) emit('save', name.value)
}
</script>

<template>
  <UiDialog
    v-model:open="open"
    title="Salvar como lista"
    description="Guarda os produtos e as quantidades do carrinho neste aparelho."
  >
    <form class="grid gap-3" @submit.prevent="submit">
      <div>
        <label for="nome-da-lista" class="mb-2 block text-sm font-bold">Nome da lista</label>
        <UiInput id="nome-da-lista" v-model="name" :maxlength="MAX_LIST_NAME" />
      </div>
      <p v-if="replaces" class="text-sm" role="status">
        Já existe uma lista com esse nome: ela será trocada por esta.
      </p>
      <p v-if="error" class="text-sm text-[var(--color-danger)]" role="alert">{{ error }}</p>
      <UiButton type="submit" :disabled="!name.trim()">
        <BookmarkIcon :size="18" aria-hidden="true" />{{ replaces ? 'Trocar a lista' : 'Salvar' }}
      </UiButton>
    </form>
  </UiDialog>
</template>
