<script setup lang="ts">
import type { StoreCoupon } from '../storefront/types'
import { bestDiscount } from './coupons'

const props = defineProps<{ subtotal: number; coupons: StoreCoupon[]; large?: boolean }>()
const discount = computed(() => bestDiscount(props.coupons, props.subtotal))
</script>

<template>
  <dl class="grid gap-1" :class="large ? 'text-lg' : 'text-sm'">
    <div class="flex justify-between gap-3" :class="{ 'text-sm': discount > 0 }">
      <dt :class="{ 'font-bold': large && !discount }">Subtotal estimado</dt>
      <dd class="font-bold"><MoneyDisplay :value="subtotal" /></dd>
    </div>
    <template v-if="discount > 0">
      <div
        class="flex justify-between gap-3 text-sm text-[var(--color-primary)]"
        data-testid="desconto-cupom"
      >
        <dt>Cupom de desconto</dt>
        <dd class="font-bold">− <MoneyDisplay :value="discount" /></dd>
      </div>
      <div class="flex justify-between gap-3 font-bold">
        <dt>Total estimado</dt>
        <dd><MoneyDisplay :value="subtotal - discount" /></dd>
      </div>
    </template>
  </dl>
</template>
