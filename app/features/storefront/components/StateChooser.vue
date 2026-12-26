<script setup lang="ts">
import { MapPinIcon } from '@lucide/vue'
import { DETECTED, STATE_COOKIE, STATE_OPTIONS, STATES } from '../states'

/** O estado que escolheu os produtos regionais da tela: o do IP ou o que a pessoa disse. */
const props = defineProps<{ state?: string | null }>()
const emit = defineEmits<{ change: [] }>()

const open = ref(false)
const chosen = useCookie<string | undefined>(STATE_COOKIE, {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
  path: '/',
})
const name = computed(() => (props.state ? STATES[props.state] : undefined))
const option = computed({
  get: () => (chosen.value && STATES[chosen.value] ? chosen.value : DETECTED),
  set: async (value: string) => {
    chosen.value = value === DETECTED ? undefined : value
    // O cookie só é escrito depois do ciclo da tela; o pedido seguinte já precisa dele.
    await nextTick()
    open.value = false
    emit('change')
  },
})
</script>

<template>
  <UiDialog
    v-model:open="open"
    title="Onde você está?"
    description="Mostramos os produtos vendidos no Brasil todo e os que só se acham no seu estado."
  >
    <template #trigger>
      <button type="button" class="state" data-testid="estado">
        <MapPinIcon :size="16" class="flex-none" aria-hidden="true" />
        <span class="sr-only">{{ name ? 'Produtos para quem está em:' : '' }}</span>
        <span class="underline underline-offset-4">{{ name ?? 'Escolher estado' }}</span>
      </button>
    </template>
    <label class="grid gap-2 text-sm font-semibold"
      >Estado<UiSelect v-model="option" :options="STATE_OPTIONS"
    /></label>
    <p class="mt-4 text-xs text-[var(--color-muted)]">
      Sem escolher, o estado é estimado pela sua internet e pode errar, mais ainda no celular. A
      escolha fica só neste aparelho.
      <a
        href="https://db-ip.com"
        target="_blank"
        rel="noopener noreferrer"
        class="underline underline-offset-2"
        >IP Geolocation by DB-IP</a
      >
    </p>
  </UiDialog>
</template>

<style scoped>
.state {
  display: inline-flex;
  min-height: 2.75rem;
  flex: none;
  align-items: center;
  gap: 0.3rem;
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  font-size: var(--text-sm);
  font-weight: 700;
}
</style>
