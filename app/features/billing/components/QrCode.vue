<script setup lang="ts">
/** QR Code de um texto (o payload do Pix), gerado no navegador. */
const props = defineProps<{ value: string; label: string; size?: number }>()
const src = ref('')

async function render() {
  const mod = await import('qrcode')
  const api = 'toDataURL' in mod ? mod : (mod as unknown as { default: typeof mod }).default
  src.value = await api.toDataURL(props.value, {
    margin: 1,
    width: (props.size ?? 232) * 2,
    errorCorrectionLevel: 'M',
  })
}
onMounted(render)
watch(() => props.value, render)
</script>

<template>
  <img
    v-if="src"
    :src="src"
    :alt="label"
    :width="size ?? 232"
    :height="size ?? 232"
    class="mx-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-2"
    data-testid="qrcode"
  />
  <div
    v-else
    class="mx-auto animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)]"
    :style="{ width: `${size ?? 232}px`, height: `${size ?? 232}px` }"
    aria-hidden="true"
  />
</template>
