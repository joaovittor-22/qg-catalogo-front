<script setup lang="ts">
defineProps<{ title: string; description: string }>()
const emit = defineEmits<{ confirm: [] }>()
const open = defineModel<boolean>('open', { default: false })
function confirm() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <UiDialog v-model:open="open" :title="title" :description="description">
    <template #trigger><slot name="trigger" /></template>
    <div class="flex justify-end gap-2">
      <UiButton variant="ghost" @click="open = false">Cancelar</UiButton>
      <UiButton variant="danger" @click="confirm">Confirmar</UiButton>
    </div>
  </UiDialog>
</template>
