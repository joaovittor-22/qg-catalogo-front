<script setup lang="ts">
import { ImageIcon, ImageUpIcon, PencilIcon, PlusIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
import ProductPicker from '~/features/banners/components/ProductPicker.vue'
import { errorMessage } from '~/features/billing/utils/errors'
import type { StoreSectionConfig } from '~/features/sections/sections'

type Banner = components['schemas']['BannerResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Banners — ${BRAND}` })

const { data: banners, status, error, refresh } = await useFetch<Banner[]>('/api/admin/banners')
const { data: sections } = await useFetch<StoreSectionConfig[]>('/api/admin/secoes')
const sectionTitle = (key?: string) =>
  sections.value?.find((section) => section.chave === key)?.titulo ?? 'seção apagada'

/** Medidas em que a imagem é gravada, iguais às do lugar onde ela aparece. */
const SIZES = {
  CARROSSEL: { width: 1200, height: 560, hint: 'Deitada, 1200 × 560.' },
  CAPA: { width: 600, height: 900, hint: 'Em pé, 600 × 900.' },
} as const

const empty = () => ({
  tipo: 'CARROSSEL' as NonNullable<Banner['tipo']>,
  descricao: '',
  secao: '',
  destinoTipo: 'NENHUM' as NonNullable<Banner['destinoTipo']>,
  destinoValor: '',
  inicio: '',
  fim: '',
  ordem: 0,
  ativo: true,
})
const form = reactive(empty())
const editing = ref<Banner>()
const file = shallowRef<File>()
const image = shallowRef<Blob>()
const preview = ref('')
const busy = ref(false)
const failure = ref('')
const feedback = ref('')
const removing = ref<Banner>()
const confirmOpen = ref(false)
const formTitle = useTemplateRef<HTMLElement>('formTitle')

function setPreview(blob?: Blob) {
  if (preview.value) URL.revokeObjectURL(preview.value)
  image.value = blob
  preview.value = blob ? URL.createObjectURL(blob) : ''
}
onBeforeUnmount(() => setPreview())

async function prepare() {
  if (!file.value) return
  failure.value = ''
  try {
    setPreview(await prepareImage(file.value, { ...SIZES[form.tipo], fit: 'cover' }))
  } catch {
    file.value = undefined
    setPreview()
    failure.value = 'Não foi possível abrir essa imagem. Tente outra, em JPG ou PNG.'
  }
}
function pick(event: Event) {
  const input = event.target as HTMLInputElement
  file.value = input.files?.[0]
  input.value = ''
  void prepare()
}
// Carrossel e capa têm medidas diferentes: a imagem escolhida é cortada de novo.
watch(() => form.tipo, prepare)

function start(banner?: Banner) {
  editing.value = banner
  file.value = undefined
  setPreview()
  failure.value = ''
  Object.assign(form, empty())
  if (banner)
    Object.assign(form, {
      ...banner,
      secao: banner.secao ?? '',
      destinoValor: banner.destinoValor ?? '',
      inicio: banner.inicio ?? '',
      fim: banner.fim ?? '',
    })
}
function edit(banner: Banner) {
  start(banner)
  feedback.value = ''
  // No celular o formulário fica abaixo da lista.
  formTitle.value?.scrollIntoView({ block: 'center' })
  formTitle.value?.focus({ preventScroll: true })
}

function problem(): string {
  if (!image.value && !editing.value?.imagemUrl) return 'Escolha a imagem.'
  if (editing.value && editing.value.tipo !== form.tipo && !image.value)
    return 'Escolha uma imagem na medida nova.'
  if (!form.descricao.trim()) return 'Descreva a imagem para quem não pode vê-la.'
  if (form.tipo === 'CAPA' && !form.secao) return 'Escolha a seção que a capa abre.'
  if (form.destinoTipo !== 'NENHUM' && !form.destinoValor.trim())
    return 'Diga o que abre quando a pessoa toca na imagem.'
  return ''
}
async function save() {
  feedback.value = ''
  failure.value = problem()
  if (failure.value) return
  busy.value = true
  try {
    const saved = await $fetch<Banner>(
      `/api/admin/banners${editing.value ? `/${editing.value.id}` : ''}`,
      {
        method: editing.value ? 'PUT' : 'POST',
        body: {
          tipo: form.tipo,
          descricao: form.descricao.trim(),
          secao: form.secao || undefined,
          destinoTipo: form.destinoTipo,
          destinoValor:
            form.destinoTipo === 'NENHUM' ? undefined : String(form.destinoValor).trim(),
          inicio: form.inicio || undefined,
          fim: form.fim || undefined,
          ordem: Number(form.ordem) || 0,
          ativo: form.ativo,
        },
      },
    )
    // Se o envio da imagem falhar, tentar de novo atualiza este banner em vez de criar outro.
    editing.value = saved
    if (image.value) {
      const body = new FormData()
      body.append('arquivo', image.value, 'banner.jpg')
      await $fetch(`/api/admin/banners/${saved.id}/imagem`, { method: 'POST', body })
    }
    start()
    feedback.value = 'Banner salvo.'
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar o banner. Tente de novo.')
  } finally {
    busy.value = false
    await refresh()
  }
}
async function remove() {
  if (!removing.value) return
  try {
    await $fetch(`/api/admin/banners/${removing.value.id}`, { method: 'DELETE' })
    if (editing.value?.id === removing.value.id) start()
    feedback.value = 'Banner removido.'
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível remover o banner.')
  }
}
function state(banner: Banner) {
  if (banner.noAr) return 'No ar'
  if (!banner.imagemUrl) return 'Sem imagem'
  return banner.ativo ? 'Fora do período' : 'Desligado'
}
const selectClass =
  'mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-normal'
const photo = usePhoto()
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Divulgação"
      title="Banners"
      description="Imagens de divulgação da página inicial: no carrossel ou como capa de uma seção."
    />
    <div class="grid items-start gap-5 xl:grid-cols-[1fr_26rem]">
      <div class="space-y-3">
        <p
          v-if="feedback"
          role="status"
          class="rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
        >
          {{ feedback }}
        </p>
        <AdminListSkeleton v-if="status === 'pending' && !banners" />
        <ErrorState
          v-else-if="error"
          title="Não foi possível carregar os banners"
          @retry="refresh"
        />
        <EmptyState
          v-else-if="!banners?.length"
          title="Nenhum banner cadastrado"
          description="Cadastre o primeiro para ele aparecer no cardápio."
        />
        <UiCard
          v-for="banner in banners"
          :key="banner.id"
          class="flex flex-wrap items-center gap-3"
          data-testid="banner"
        >
          <span
            class="grid h-16 w-24 flex-none place-items-center overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] text-[var(--color-muted)]"
          >
            <img
              v-if="banner.imagemUrl"
              :src="photo(banner.imagemUrl, 'p')"
              alt=""
              class="size-full object-contain"
              loading="lazy"
            />
            <ImageIcon v-else :size="20" aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1 basis-40">
            <strong class="break-words">{{ banner.descricao }}</strong>
            <p class="text-sm text-[var(--color-muted)]">
              {{
                banner.tipo === 'CAPA'
                  ? `Capa de ${sectionTitle(banner.secao)}`
                  : banner.secao
                    ? `Carrossel antes de ${sectionTitle(banner.secao)}`
                    : 'Carrossel do topo'
              }}
              · {{ describePeriod(banner.inicio, banner.fim) }}
            </p>
          </div>
          <UiBadge :tone="banner.noAr ? 'success' : 'neutral'">{{ state(banner) }}</UiBadge>
          <div class="flex">
            <UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Editar ${banner.descricao}`"
              @click="edit(banner)"
              ><PencilIcon :size="17"
            /></UiButton>
            <UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Remover ${banner.descricao}`"
              @click="((removing = banner), (confirmOpen = true))"
              ><Trash2Icon :size="17"
            /></UiButton>
          </div>
        </UiCard>
      </div>
      <form novalidate @submit.prevent="save">
        <UiCard class="space-y-4">
          <h2
            ref="formTitle"
            tabindex="-1"
            class="font-[var(--font-display)] text-xl font-bold outline-none"
          >
            {{ editing ? 'Editar banner' : 'Novo banner' }}
          </h2>
          <label class="block text-sm font-bold"
            >Onde aparece
            <select v-model="form.tipo" :class="selectClass">
              <option value="CARROSSEL">Carrossel</option>
              <option value="CAPA">Capa de seção</option>
            </select>
          </label>
          <label class="block text-sm font-bold"
            >{{ form.tipo === 'CAPA' ? 'Seção' : 'Posição' }}
            <select v-model="form.secao" :class="selectClass" data-testid="banner-secao">
              <option value="">
                {{ form.tipo === 'CAPA' ? 'Escolha a seção' : 'No alto da página' }}
              </option>
              <option v-for="section in sections" :key="section.chave" :value="section.chave">
                {{ form.tipo === 'CAPA' ? '' : 'Antes de ' }}{{ section.titulo }}
              </option>
            </select>
          </label>
          <div>
            <label class="upload">
              <img
                v-if="preview || editing?.imagemUrl"
                :src="preview || editing?.imagemUrl"
                alt="Prévia da imagem"
                class="max-h-64 w-full object-contain"
              />
              <span class="flex min-h-11 items-center justify-center gap-2 text-sm font-bold"
                ><ImageUpIcon :size="18" aria-hidden="true" />{{
                  preview || editing?.imagemUrl ? 'Trocar imagem' : 'Escolher imagem'
                }}</span
              >
              <input
                type="file"
                accept="image/*"
                class="sr-only"
                data-testid="banner-imagem"
                @change="pick"
              />
            </label>
            <p class="mt-1 text-xs text-[var(--color-muted)]">
              {{ SIZES[form.tipo].hint }} Outra medida é cortada pelo centro.
            </p>
          </div>
          <label class="block text-sm font-bold"
            >Descrição da imagem<UiInput
              v-model="form.descricao"
              class="mt-1"
              maxlength="160"
              placeholder="Panetones Bauducco em oferta"
            /><span class="mt-1 block text-xs font-normal text-[var(--color-muted)]"
              >É o que o leitor de tela fala no lugar dela.</span
            ></label
          >
          <label class="block text-sm font-bold"
            >Ao tocar, abre
            <select
              v-model="form.destinoTipo"
              :class="selectClass"
              @change="form.destinoValor = ''"
            >
              <option value="NENHUM">Nada, é só a imagem</option>
              <option value="SECAO">Uma seção</option>
              <option value="BUSCA">Uma busca</option>
              <option value="PRODUTO">Um produto</option>
            </select>
          </label>
          <label v-if="form.destinoTipo === 'SECAO'" class="block text-sm font-bold"
            >Seção que abre
            <select v-model="form.destinoValor" :class="selectClass">
              <option value="">Escolha a seção</option>
              <option v-for="section in sections" :key="section.chave" :value="section.chave">
                {{ section.titulo }}
              </option>
            </select>
          </label>
          <label v-else-if="form.destinoTipo === 'BUSCA'" class="block text-sm font-bold"
            >O que buscar<UiInput
              v-model="form.destinoValor"
              class="mt-1"
              maxlength="100"
              placeholder="panetone"
          /></label>
          <ProductPicker
            v-else-if="form.destinoTipo === 'PRODUTO'"
            :key="editing?.id ?? 'novo'"
            v-model="form.destinoValor"
          />
          <div class="grid grid-cols-2 gap-3">
            <label class="block text-sm font-bold"
              >Começa em<UiInput v-model="form.inicio" type="date" class="mt-1"
            /></label>
            <label class="block text-sm font-bold"
              >Termina em<UiInput v-model="form.fim" type="date" class="mt-1"
            /></label>
          </div>
          <label class="block text-sm font-bold"
            >Ordem<UiInput v-model="form.ordem" type="number" min="0" max="9999" class="mt-1"
          /></label>
          <label class="flex min-h-11 items-center justify-between font-bold"
            >Banner ligado<UiSwitch v-model="form.ativo"
          /></label>
          <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">
            {{ failure }}
          </p>
          <div class="flex gap-2">
            <UiButton v-if="editing" class="flex-1" variant="outline" @click="start()"
              >Cancelar</UiButton
            ><UiButton type="submit" class="flex-1" :disabled="busy"
              ><PlusIcon v-if="!editing" :size="17" aria-hidden="true" />{{
                busy ? 'Salvando…' : editing ? 'Salvar' : 'Criar banner'
              }}</UiButton
            >
          </div>
        </UiCard>
      </form>
    </div>
    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Remover este banner?"
      description="Ele sai do cardápio na hora, e a imagem é apagada."
      @confirm="remove"
    />
  </div>
</template>

<style scoped>
.upload {
  display: block;
  cursor: pointer;
  overflow: hidden;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
}
.upload:focus-within {
  outline: 3px solid color-mix(in srgb, var(--color-primary), white 35%);
}
</style>
