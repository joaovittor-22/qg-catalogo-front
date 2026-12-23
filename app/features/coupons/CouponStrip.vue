<script setup lang="ts">
import type { StoreCoupon } from '../storefront/types'
import { couponValue, shortCurrency } from './coupons'

defineProps<{ coupons: StoreCoupon[] }>()
</script>

<template>
  <!-- O tabindex deixa quem usa teclado rolar a fileira. -->
  <ul class="coupon-strip" aria-label="Cupons da loja" tabindex="0" data-testid="cupons">
    <li v-for="coupon in coupons" :key="coupon.id" class="coupon">
      <strong>Economize {{ couponValue(coupon) }}</strong>
      <span
        >Acima de {{ shortCurrency(coupon.minimo ?? 0)
        }}<template v-if="coupon.teto">, até {{ shortCurrency(coupon.teto) }}</template></span
      >
    </li>
  </ul>
</template>

<style scoped>
.coupon-strip {
  display: flex;
  gap: var(--space-2);
  margin: var(--space-4) 0 0;
  overflow-x: auto;
  padding: 0;
  list-style: none;
  overscroll-behavior-inline: contain;
  scrollbar-width: none;
}
.coupon {
  position: relative;
  display: grid;
  min-width: 9.5rem;
  flex: 1 0 auto;
  align-content: center;
  border-radius: var(--radius-md);
  color: var(--color-primary-foreground);
  background: var(--color-primary);
  padding: var(--space-2) var(--space-5);
  text-align: center;
  line-height: 1.25;
}
/* O recorte dos dois lados, como num cupom de papel. */
.coupon::before,
.coupon::after {
  position: absolute;
  top: 50%;
  width: 0.9rem;
  height: 0.9rem;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  content: '';
  transform: translateY(-50%);
}
.coupon::before {
  left: -0.5rem;
}
.coupon::after {
  right: -0.5rem;
}
.coupon strong {
  font-size: var(--text-sm);
}
.coupon span {
  font-size: 0.75rem;
}
</style>
