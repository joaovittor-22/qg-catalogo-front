<script setup lang="ts">
import type { StoreProfile } from '../../storefront/types'
import { weekHours } from '../store-menu'

const props = defineProps<{ store: StoreProfile; open: boolean }>()
const days = computed(() => weekHours(props.store))
</script>

<template>
  <div>
    <p
      class="font-bold"
      :class="open ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'"
    >
      {{ open ? 'Aberta agora' : 'Fechada agora' }}
    </p>
    <p v-if="!days.length" class="mt-2 text-sm text-[var(--color-muted)]">
      A loja ainda não informou os horários.
    </p>
    <dl v-else class="mt-3">
      <div
        v-for="day in days"
        :key="day.day"
        class="flex justify-between gap-3 border-b border-[var(--color-border)] py-2.5 last:border-0"
        :class="day.today ? 'font-bold' : ''"
        :aria-current="day.today ? 'date' : undefined"
      >
        <dt>{{ day.label }}<template v-if="day.today"> (hoje)</template></dt>
        <dd :class="day.hours === 'Fechada' ? 'text-[var(--color-muted)]' : ''">{{ day.hours }}</dd>
      </div>
    </dl>
  </div>
</template>
