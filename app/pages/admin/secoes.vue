<script setup lang="ts">
import { ImageUpIcon, XIcon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'
import SectionEditor from '~/features/sections/components/SectionEditor.vue'
import {
  sectionsProblem,
  toEditable,
  toRequest,
  type EditableSection,
  type StoreSectionConfig,
} from '~/features/sections/sections'

definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Página inicial — ${BRAND}` })

const { data, status, error, refresh } = await useFetch<StoreSectionConfig[]>('/api/admin/secoes')
const sections = ref<EditableSection[]>(toEditable(data.value ?? []))
watch(data, (value) => {
  sections.value = toEditable(value ?? [])
})
const busy = ref(false)
const feedback = ref('')
const failure = ref('')
const changed = computed(
  () =>
    JSON.stringify(toRequest(sections.value)) !==
    JSON.stringify(toRequest(toEditable(data.value ?? []))),
)
watch(changed, (value) => {
  if (value) feedback.value = ''
})

async function run(action: () => Promise<unknown>, done: string, fallback: string) {
  feedback.value = ''
  failure.value = sectionsProblem(sections.value)
  if (failure.value) return
  busy.value = true
  try {
    await action()
    await nextTick()
    feedback.value = done
  } catch (reason) {
    failure.value = errorMessage(reason, fallback)
  } finally {
    busy.value = false
  }
}
async function persist() {
  data.value = await $fetch<StoreSectionConfig[]>('/api/admin/secoes', {
    method: 'PUT',
    body: { secoes: toRequest(sections.value) },
  })
}
const save = () => run(persist, 'Página inicial atualizada.', 'Não foi possível salvar.')

/** A imagem fica na seção gravada: por isso a lista é salva antes. */
function changeIcon(section: EditableSection, file?: File) {
  const index = sections.value.findIndex((item) => item.id === section.id)
  return run(
    async () => {
      const image = file && (await prepareImage(file, { width: 240, height: 240, fit: 'contain' }))
      await persist()
      const url = `/api/admin/secoes/${sections.value[index]?.chave}/icone`
      if (image) {
        const body = new FormData()
        body.append('arquivo', image, 'icone.jpg')
        await $fetch(url, { method: 'POST', body })
      } else await $fetch(url, { method: 'DELETE' })
      await refresh()
    },
    file ? 'Imagem do ícone trocada.' : 'O ícone voltou a usar a foto de um produto.',
    'Não foi possível usar essa imagem. Tente outra, em JPG ou PNG.',
  )
}
function pickIcon(section: EditableSection, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void changeIcon(section, file)
}
const photo = usePhoto()
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Cardápio"
      title="Página inicial"
      description="Escolha quais seções aparecem, com que nome e em que ordem. A seção sem produto à venda não aparece, e a loja precisa de pelo menos 25 produtos para ter seções."
    />
    <AdminListSkeleton v-if="status === 'pending' && !data" />
    <ErrorState v-else-if="error" title="Não foi possível carregar as seções" @retry="refresh" />
    <UiCard v-else class="max-w-3xl">
      <p class="mb-3 text-sm text-[var(--color-muted)]">
        O ícone aparece no alto do cardápio e abre a seção. Ele usa a foto de um produto dela; para
        pôr outra imagem, toque no círculo.
      </p>
      <SectionEditor v-model="sections">
        <template #icon="{ section }">
          <label
            v-if="section.icone"
            class="upload relative grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-primary)] hover:border-[var(--color-primary)]"
          >
            <img
              v-if="section.iconeUrl"
              :src="photo(section.iconeUrl, 'p')"
              alt=""
              class="size-full rounded-full object-contain"
              width="44"
              height="44"
            />
            <ImageUpIcon v-else :size="18" aria-hidden="true" />
            <input
              type="file"
              accept="image/*"
              class="sr-only"
              :aria-label="`Trocar a imagem do ícone de ${section.titulo}`"
              :disabled="busy"
              @change="pickIcon(section, $event)"
            />
          </label>
          <UiButton
            v-if="section.icone && section.iconeUrl"
            size="icon"
            variant="ghost"
            :disabled="busy"
            :aria-label="`Tirar a imagem do ícone de ${section.titulo}`"
            @click="changeIcon(section)"
            ><XIcon :size="17"
          /></UiButton>
        </template>
      </SectionEditor>
      <div
        class="mt-4 space-y-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
        :class="{ 'sticky bottom-24 z-10 min-[860px]:bottom-4': changed || failure || feedback }"
      >
        <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">{{ failure }}</p>
        <p v-if="feedback" role="status" class="text-sm font-bold text-[var(--color-success)]">
          {{ feedback }}
        </p>
        <UiButton class="w-full" :disabled="busy || !changed" @click="save">{{
          busy ? 'Salvando…' : changed ? 'Salvar página inicial' : 'Tudo salvo'
        }}</UiButton>
      </div>
    </UiCard>
  </div>
</template>

<style scoped>
.upload:focus-within {
  outline: 3px solid color-mix(in srgb, var(--color-primary), white 35%);
}
</style>
