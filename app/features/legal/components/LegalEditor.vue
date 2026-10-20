<script setup lang="ts">
import { AlertTriangleIcon, ExternalLinkIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'
import { listPlaceholders } from '../markdown'
import LegalText from './LegalText.vue'

type Document = components['schemas']['DocumentoResponse']
type Summary = components['schemas']['ResumoResponse']

const props = defineProps<{
  type: 'termos' | 'privacidade' | 'privacidade-clientes' | 'entregador'
  label: string
}>()

const base = computed(() => `/api/platform/documentos-legais/${props.type}`)
const { data: current, refresh: refreshCurrent } = await useFetch<Document>(base, {
  key: `legal-atual-${props.type}`,
})
const { data: history, refresh: refreshHistory } = await useFetch<Summary[]>(
  () => `${base.value}/versoes`,
  { key: `legal-historico-${props.type}` },
)

const title = ref(current.value?.titulo ?? '')
const content = ref((current.value?.conteudo ?? '').trim())
const summary = ref('')
const preview = ref(false)
const publishing = ref(false)
const confirming = ref(false)
const message = ref('')
const published = ref('')
const viewing = ref<Document | null>(null)

const dirty = computed(
  () =>
    content.value.replace(/\r\n/g, '\n').trim() !==
      (current.value?.conteudo ?? '').replace(/\r\n/g, '\n').trim() ||
    title.value.trim() !== (current.value?.titulo ?? ''),
)
const pending = computed(() => listPlaceholders(content.value))
const nextVersion = computed(() => (current.value?.versao ?? 0) + 1)

function formatDate(value?: string) {
  return value
    ? new Date(value).toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : ''
}

async function publish() {
  publishing.value = true
  message.value = ''
  published.value = ''
  try {
    const doc = await $fetch<Document>(base.value, {
      method: 'POST',
      body: {
        titulo: title.value.trim(),
        conteudo: content.value,
        resumoDaMudanca: summary.value.trim() || undefined,
      },
    })
    await Promise.all([refreshCurrent(), refreshHistory()])
    title.value = current.value?.titulo ?? title.value
    content.value = (current.value?.conteudo ?? content.value).trim()
    summary.value = ''
    published.value = `Versão ${doc.versao} publicada. Quem se cadastrar agora aceita este texto.`
  } catch (error) {
    message.value = errorMessage(error, 'Não foi possível publicar. Tente de novo.')
  } finally {
    publishing.value = false
  }
}

async function view(version: number) {
  message.value = ''
  try {
    viewing.value = await $fetch<Document>(`${base.value}/versoes/${version}`)
  } catch (error) {
    message.value = errorMessage(error, 'Não foi possível abrir essa versão.')
  }
}

function useAsBase(doc: Document) {
  title.value = doc.titulo ?? title.value
  content.value = (doc.conteudo ?? '').trim()
  viewing.value = null
  preview.value = false
}

function discard() {
  title.value = current.value?.titulo ?? ''
  content.value = (current.value?.conteudo ?? '').trim()
  summary.value = ''
}
</script>

<template>
  <div class="space-y-4" :data-testid="`editor-${type}`">
    <UiCard class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-sm text-[var(--color-muted)]">Em vigor</p>
        <p class="font-bold" data-testid="versao-em-vigor">
          Versão {{ current?.versao }} · publicada em {{ formatDate(current?.publicadoEm) }}
        </p>
      </div>
      <a v-if="type !== 'entregador'" :href="`/${type}`" target="_blank" rel="noopener">
        <UiButton variant="outline" size="sm"
          ><ExternalLinkIcon :size="16" />Ver a página pública</UiButton
        >
      </a>
    </UiCard>

    <p
      v-if="published"
      role="status"
      data-testid="publicado"
      class="rounded-xl bg-[color-mix(in_srgb,var(--color-success),white_88%)] p-3 text-sm font-semibold text-[var(--color-success)]"
    >
      {{ published }}
    </p>
    <p
      v-if="message"
      role="alert"
      class="rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
    >
      {{ message }}
    </p>

    <div
      v-if="pending.length"
      role="alert"
      data-testid="pendencias"
      class="rounded-xl border border-[var(--color-warning,#c27a00)] bg-[color-mix(in_srgb,var(--color-warning,#c27a00),white_90%)] p-4 text-sm"
    >
      <p class="flex items-center gap-2 font-bold">
        <AlertTriangleIcon :size="18" />{{ pending.length }} dado(s) da empresa por preencher
      </p>
      <p class="mt-1">
        Troque cada trecho <strong>[PREENCHER: …]</strong> pelo dado real e publique antes de abrir
        o cadastro ao público:
      </p>
      <ul class="mt-2 list-disc space-y-0.5 pl-5">
        <li v-for="item in pending" :key="item">{{ item }}</li>
      </ul>
    </div>

    <UiCard class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-[var(--font-display)] text-xl font-bold">Editar o texto</h2>
        <div class="flex gap-1 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-1">
          <UiButton
            :variant="preview ? 'ghost' : 'secondary'"
            size="sm"
            :data-testid="`${type}-editar`"
            @click="preview = false"
            >Texto</UiButton
          >
          <UiButton
            :variant="preview ? 'secondary' : 'ghost'"
            size="sm"
            :data-testid="`${type}-previa`"
            @click="preview = true"
            >Pré-visualizar</UiButton
          >
        </div>
      </div>

      <template v-if="!preview">
        <label class="block text-sm font-bold"
          >Título<UiInput v-model="title" class="mt-1" :data-testid="`${type}-titulo`"
        /></label>
        <label class="block text-sm font-bold"
          >Texto
          <span class="font-normal text-[var(--color-muted)]"
            >(use <code>## Título</code>, <code>- item</code> e <code>**negrito**</code>)</span
          ><UiTextarea
            v-model="content"
            class="mt-1 min-h-[26rem] font-mono text-sm font-normal"
            :data-testid="`${type}-texto`"
          />
        </label>
      </template>
      <LegalText v-else :text="content" />

      <label class="block text-sm font-bold"
        >O que mudou <span class="font-normal text-[var(--color-muted)]">(opcional)</span
        ><UiInput
          v-model="summary"
          class="mt-1"
          placeholder="Ex.: Incluímos o prazo de eliminação dos dados"
          :data-testid="`${type}-resumo`"
        />
      </label>

      <div class="flex flex-wrap justify-end gap-2">
        <UiButton variant="ghost" :disabled="!dirty || publishing" @click="discard"
          >Descartar alterações</UiButton
        >
        <UiButton
          :disabled="!dirty || publishing || !title.trim() || !content.trim()"
          :data-testid="`${type}-publicar`"
          @click="confirming = true"
          >{{ publishing ? 'Publicando…' : `Publicar versão ${nextVersion}` }}</UiButton
        >
      </div>
    </UiCard>

    <UiCard class="space-y-3">
      <h2 class="font-[var(--font-display)] text-xl font-bold">Versões publicadas</h2>
      <p class="text-sm text-[var(--color-muted)]">
        Uma versão publicada nunca muda: o aceite de cada lojista aponta para o texto que ele leu.
      </p>
      <ul class="divide-y divide-[var(--color-border)]" :data-testid="`${type}-historico`">
        <li
          v-for="item in history"
          :key="item.id"
          class="flex flex-wrap items-center justify-between gap-2 py-3"
        >
          <div class="min-w-0 flex-1">
            <p class="font-semibold">
              Versão {{ item.versao }}
              <UiBadge v-if="item.versao === current?.versao" tone="success">Em vigor</UiBadge>
            </p>
            <p class="break-words text-xs text-[var(--color-muted)]">
              {{ formatDate(item.publicadoEm)
              }}<template v-if="item.resumoDaMudanca"> · {{ item.resumoDaMudanca }}</template>
            </p>
          </div>
          <UiButton
            variant="outline"
            size="sm"
            class="shrink-0"
            :data-testid="`${type}-ver-${item.versao}`"
            @click="view(item.versao ?? 0)"
            >Ver</UiButton
          >
        </li>
      </ul>
    </UiCard>

    <UiCard v-if="viewing" class="space-y-3" data-testid="versao-aberta">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-[var(--font-display)] text-xl font-bold">
          {{ viewing.titulo }} — versão {{ viewing.versao }}
        </h2>
        <div class="flex gap-2">
          <UiButton variant="outline" size="sm" @click="useAsBase(viewing)"
            >Usar como base</UiButton
          >
          <UiButton variant="ghost" size="sm" @click="viewing = null">Fechar</UiButton>
        </div>
      </div>
      <LegalText :text="viewing.conteudo ?? ''" />
    </UiCard>

    <UiDialog
      v-model:open="confirming"
      :title="`Publicar a versão ${nextVersion}?`"
      description="Quem se cadastrar a partir de agora aceita este texto. A versão atual fica arquivada e não pode ser alterada depois."
    >
      <div class="flex justify-end gap-2">
        <UiButton variant="ghost" @click="confirming = false">Cancelar</UiButton>
        <UiButton :data-testid="`${type}-confirmar`" @click="((confirming = false), publish())"
          >Publicar</UiButton
        >
      </div>
    </UiDialog>
  </div>
</template>
