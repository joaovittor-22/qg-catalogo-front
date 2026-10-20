<script setup lang="ts">
/** Quanto da franquia de pedidos do mês já foi usado. Sem limite, só o total. */
const props = defineProps<{ usados: number; limite?: number | null }>()
const percent = computed(() =>
  props.limite ? Math.min(100, Math.round((props.usados / props.limite) * 100)) : 0,
)
const tone = computed(() =>
  percent.value >= 100
    ? 'var(--color-danger)'
    : percent.value >= 80
      ? 'var(--color-warning)'
      : 'var(--color-primary)',
)
</script>

<template>
  <div data-testid="uso-plano">
    <template v-if="limite">
      <div class="flex items-baseline justify-between gap-2 text-sm">
        <span class="font-bold">Pedidos neste mês</span>
        <span data-testid="uso-texto"
          ><strong>{{ usados }}</strong> de {{ limite }}</span
        >
      </div>
      <div
        class="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--color-surface-muted)]"
        role="progressbar"
        :aria-valuenow="usados"
        aria-valuemin="0"
        :aria-valuemax="limite"
        aria-label="Pedidos usados neste mês"
      >
        <div
          class="h-full rounded-full transition-all"
          :style="{ width: `${percent}%`, backgroundColor: tone }"
        />
      </div>
      <p v-if="percent >= 100" class="mt-2 text-sm font-semibold text-[var(--color-danger)]">
        Você atingiu o limite: novos pedidos ficam bloqueados até o próximo mês ou até trocar de
        plano.
      </p>
      <p v-else-if="percent >= 80" class="mt-2 text-sm text-[var(--color-warning)]">
        Falta pouco para o limite do mês. Considere um plano maior.
      </p>
    </template>
    <p v-else class="text-sm">
      <span class="font-bold">Pedidos neste mês:</span>{{ ' ' }}
      <strong data-testid="uso-texto">{{ usados }}</strong> · sem limite
    </p>
  </div>
</template>
