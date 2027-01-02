<script setup lang="ts">
import { CopyIcon } from '@lucide/vue'

/** Só na loja pública: leva o pedido como texto, sem salvar nada na loja. */
const props = defineProps<{ text: string; disabled?: boolean }>()
/** O pedido saiu daqui, copiado pelo botão ou à mão. */
const emit = defineEmits<{ taken: [] }>()
const copied = ref(false)
const blocked = ref(false)
let hideNotice: ReturnType<typeof setTimeout> | undefined

async function copy() {
  clearTimeout(hideNotice)
  copied.value = false
  blocked.value = false
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    hideNotice = setTimeout(() => (copied.value = false), 3000)
  } catch {
    // Navegador de dentro de outro aplicativo costuma bloquear: o texto aparece para copiar à mão.
    blocked.value = true
  }
  emit('taken')
}
onBeforeUnmount(() => clearTimeout(hideNotice))
</script>

<template>
  <div class="space-y-3" data-testid="copiar-pedido">
    <p class="or" aria-hidden="true">ou</p>
    <UiButton class="w-full" size="lg" variant="outline" :disabled="disabled" @click="copy"
      ><CopyIcon :size="18" aria-hidden="true" />Copiar pedido</UiButton
    >
    <template v-if="blocked">
      <p role="alert" class="text-center text-sm">
        O navegador não deixou copiar. Selecione o texto abaixo e copie.
      </p>
      <UiTextarea
        :model-value="text"
        readonly
        rows="10"
        aria-label="Texto do pedido"
        @focus="($event.target as HTMLTextAreaElement).select()"
      />
    </template>
    <Teleport to="body">
      <UiToast
        v-if="copied"
        class="text-center"
        message="Pedido copiado para área de transferência"
      />
    </Teleport>
  </div>
</template>

<style scoped>
.or {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-muted);
  font-size: var(--text-sm);
}
.or::before,
.or::after {
  height: 1px;
  flex: 1;
  background: var(--color-border);
  content: '';
}
</style>
