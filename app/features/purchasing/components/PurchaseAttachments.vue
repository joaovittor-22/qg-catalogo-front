<script setup lang="ts">
import { DownloadIcon, FileTextIcon, ImageIcon, PaperclipIcon, Trash2Icon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'
import { formatDate } from '~/utils/date'
import { shrinkPhoto } from '~/utils/image'
import { fileSize, type Attachment, type Purchase } from '../purchasing'

const MAX_BYTES = 5 * 1024 * 1024
const props = defineProps<{ purchase: Purchase }>()
const files = defineModel<Attachment[]>({ required: true })

const base = computed(() => `/api/admin/compras/pedidos/${props.purchase.id}/anexos`)
const limit = computed(() => props.purchase.maximoAnexos ?? 15)
const free = computed(() => limit.value - files.value.length)
const progress = ref('')
const failures = ref<string[]>([])
const removing = ref<Attachment>()
const confirmOpen = ref(false)
const input = ref<HTMLInputElement>()

async function upload(event: Event) {
  const element = event.target as HTMLInputElement
  const chosen = [...(element.files ?? [])]
  element.value = ''
  failures.value = []
  if (chosen.length > free.value) {
    failures.value = [
      `O pedido aceita até ${limit.value} arquivos, e ${free.value === 1 ? 'cabe só mais 1' : `cabem só mais ${free.value}`}.`,
    ]
    return
  }
  for (const [index, file] of chosen.entries()) {
    progress.value = `Enviando ${index + 1} de ${chosen.length}…`
    try {
      // Foto de celular passa fácil de 5 MB; menor, sobe rápido e continua legível.
      const content = file.type.startsWith('image/') ? await shrinkPhoto(file) : file
      if (content.size > MAX_BYTES) throw { data: { message: 'passa de 5 MB.' } }
      const body = new FormData()
      body.append('arquivo', content, file.name)
      const saved = await $fetch<Attachment>(base.value, { method: 'POST', body })
      files.value = [...files.value, saved]
    } catch (reason) {
      failures.value.push(`${file.name}: ${errorMessage(reason, 'não foi possível enviar.')}`)
    }
  }
  progress.value = ''
}
async function remove() {
  const target = removing.value
  if (!target) return
  failures.value = []
  try {
    await $fetch(`${base.value}/${target.id}`, { method: 'DELETE' })
    files.value = files.value.filter((file) => file.id !== target.id)
  } catch (reason) {
    failures.value = [errorMessage(reason, 'Não foi possível remover o arquivo.')]
  }
}
</script>

<template>
  <UiCard class="space-y-3">
    <div class="flex items-baseline justify-between gap-3">
      <h2 class="font-[var(--font-display)] text-xl font-bold">Arquivos</h2>
      <span class="text-sm tabular-nums text-[var(--color-muted)]" data-testid="contagem-anexos"
        >{{ files.length }} de {{ limit }}</span
      >
    </div>
    <p class="text-sm text-[var(--color-muted)]">
      Comprovante, fatura ou nota fiscal: PDF, XML ou foto, até 5 MB cada. Só o admin da loja vê.
    </p>
    <ul v-if="files.length" class="divide-y divide-[var(--color-border)]">
      <li v-for="file in files" :key="file.id" class="flex items-center gap-1 py-1">
        <component
          :is="file.tipo?.startsWith('image/') ? ImageIcon : FileTextIcon"
          :size="18"
          class="flex-none text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span class="min-w-0 flex-1 px-2"
          ><span class="block break-words text-sm font-semibold">{{ file.nome }}</span
          ><span class="text-xs text-[var(--color-muted)]"
            >{{ fileSize(file.tamanho)
            }}<template v-if="file.enviadoEm"> · {{ formatDate(file.enviadoEm) }}</template></span
          ></span
        >
        <a
          :href="`${base}/${file.id}`"
          download
          class="grid size-11 flex-none place-items-center rounded-[var(--radius-md)] hover:bg-[var(--color-surface-muted)]"
          :aria-label="`Baixar ${file.nome}`"
          ><DownloadIcon :size="17" aria-hidden="true"
        /></a>
        <UiButton
          size="icon"
          variant="ghost"
          :aria-label="`Remover ${file.nome}`"
          @click="((removing = file), (confirmOpen = true))"
          ><Trash2Icon :size="17"
        /></UiButton>
      </li>
    </ul>
    <input
      ref="input"
      type="file"
      multiple
      accept=".pdf,.xml,image/jpeg,image/png,image/webp"
      class="sr-only"
      tabindex="-1"
      aria-label="Escolher arquivos"
      data-testid="anexar"
      @change="upload"
    />
    <UiButton
      variant="outline"
      class="w-full"
      :disabled="Boolean(progress) || free <= 0"
      @click="input?.click()"
      ><PaperclipIcon :size="17" aria-hidden="true" />{{
        progress || (free > 0 ? 'Anexar arquivos' : 'Limite de arquivos atingido')
      }}</UiButton
    >
    <ul v-if="failures.length" role="alert" class="space-y-1 text-sm text-[var(--color-danger)]">
      <li v-for="failure in failures" :key="failure" class="break-words">{{ failure }}</li>
    </ul>
    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Remover este arquivo?"
      :description="`${removing?.nome ?? 'O arquivo'} é apagado de vez.`"
      @confirm="remove"
    />
  </UiCard>
</template>
