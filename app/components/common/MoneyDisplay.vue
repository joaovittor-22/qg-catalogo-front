<script setup lang="ts">
import { computed } from 'vue'
import { formatCurrency } from '~/utils/currency'
const props = defineProps<{ value: number }>()
const formatted = computed(() => formatCurrency(props.value))
</script>

<template>
  <span>{{ formatted }}</span>
</template>
