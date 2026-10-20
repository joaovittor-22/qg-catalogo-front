<script setup lang="ts">
import { CheckIcon, CopyIcon } from '@lucide/vue'

/** Código para copiar (Pix copia e cola, linha digitável): um toque e vai para a área de transferência. */
const props = defineProps<{ label: string; value: string; button?: string; testid?: string }>()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
  } catch {
    // Sem a API moderna (HTTP, navegador antigo): seleciona e copia na mão.
    const area = document.createElement('textarea')
    area.value = props.value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 2500)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="space-y-2">
    <p class="text-sm font-bold">{{ label }}</p>
    <code
      class="block break-all rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-xs leading-relaxed"
      :data-testid="testid"
      >{{ value }}</code
    >
    <UiButton
      class="w-full"
      :variant="copied ? 'secondary' : 'primary'"
      :data-testid="testid ? `${testid}-copiar` : undefined"
      @click="copy"
    >
      <component :is="copied ? CheckIcon : CopyIcon" :size="17" aria-hidden="true" />
      {{ copied ? 'Copiado!' : (button ?? 'Copiar') }}
    </UiButton>
    <p class="sr-only" role="status" aria-live="polite">{{ copied ? 'Código copiado.' : '' }}</p>
  </div>
</template>
