<script setup lang="ts">
import type { JoinMode } from '../types'

/** Antes de pôr uma lista na sacola que já tem produtos. */
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ choose: [mode: JoinMode] }>()
function choose(mode: JoinMode) {
  open.value = false
  emit('choose', mode)
}
</script>

<template>
  <UiDialog
    v-model:open="open"
    title="Seu carrinho já tem produtos"
    description="Quer somar a lista ao que já escolheu ou trocar tudo por ela?"
  >
    <div class="grid gap-2">
      <UiButton @click="choose('adicionar')">Adicionar ao carrinho</UiButton>
      <UiButton variant="outline" @click="choose('substituir')">Substituir o carrinho</UiButton>
    </div>
  </UiDialog>
</template>
