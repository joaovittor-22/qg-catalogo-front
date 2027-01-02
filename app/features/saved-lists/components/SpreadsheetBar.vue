<script setup lang="ts">
import { ChevronDownIcon, FileDownIcon, FileUpIcon } from '@lucide/vue'
import { downloadText } from '~/utils/download'
import { sampleCsv } from '../spreadsheet'

/** Traz listas de um CSV e leva as marcadas, ou todas, para um. Sem lista nenhuma, só traz. */
defineProps<{
  total: number
  selected: number
  reading: boolean
  exporting: boolean
  error?: string
}>()
const emit = defineEmits<{ file: [file: File]; exportAll: []; exportSelected: [] }>()
const input = useTemplateRef('input')
function onChange() {
  const file = input.value?.files?.[0]
  if (file) emit('file', file)
  // Escolher o mesmo arquivo de novo, depois de corrigir, também avisa.
  if (input.value) input.value.value = ''
}
</script>

<template>
  <section
    :class="
      !total &&
      'rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-4'
    "
    aria-label="Planilha de listas"
    data-testid="planilha"
  >
    <h2 v-if="!total" class="mb-3 font-bold">Trazer listas de uma planilha</h2>
    <div class="flex flex-wrap items-center gap-2">
      <input
        ref="input"
        type="file"
        accept=".csv,.txt,text/csv,text/comma-separated-values,text/plain,application/csv,application/vnd.ms-excel"
        class="sr-only"
        tabindex="-1"
        aria-hidden="true"
        data-testid="arquivo-da-lista"
        @change="onChange"
      />
      <UiButton
        size="sm"
        :variant="total ? 'outline' : undefined"
        :disabled="reading"
        @click="input?.click()"
        ><FileUpIcon :size="18" aria-hidden="true" />{{
          reading ? 'Lendo a planilha…' : 'Importar CSV'
        }}</UiButton
      >
      <UiButton
        v-if="total"
        size="sm"
        variant="outline"
        :disabled="exporting"
        @click="$emit('exportAll')"
        ><FileDownIcon :size="18" aria-hidden="true" />{{
          total === 1 ? 'Exportar lista' : `Exportar todas (${total})`
        }}</UiButton
      >
      <UiButton
        v-if="total > 1 && selected"
        size="sm"
        :disabled="exporting"
        @click="$emit('exportSelected')"
        ><FileDownIcon :size="18" aria-hidden="true" />Exportar
        {{ selected === 1 ? '1 selecionada' : `${selected} selecionadas` }}</UiButton
      >
    </div>
    <p v-if="error" class="mt-2 text-sm text-[var(--color-danger)]" role="alert">{{ error }}</p>
    <p v-if="total > 1 && !selected" class="mt-2 text-xs text-[var(--color-muted)]">
      Para exportar só algumas, marque a caixa de cada uma.
    </p>
    <details class="group mt-1 text-sm" :open="!total">
      <summary
        class="inline-flex min-h-11 cursor-pointer items-center gap-1 font-bold text-[var(--color-primary)]"
      >
        <ChevronDownIcon
          :size="18"
          aria-hidden="true"
          class="transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />Como é a planilha
      </summary>
      <p class="text-[var(--color-muted)]">
        É um arquivo CSV, que abre no Excel e no Google Planilhas. Para importar, basta a coluna
        “Produto” e, se quiser, “Quantidade”. Com a coluna “Lista”, um arquivo traz várias listas.
      </p>
      <UiButton
        size="sm"
        variant="ghost"
        class="mt-1"
        @click="downloadText('modelo-de-lista.csv', sampleCsv(), 'text/csv;charset=utf-8')"
        >Baixar um modelo</UiButton
      >
    </details>
  </section>
</template>
