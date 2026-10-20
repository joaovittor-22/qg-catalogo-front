<script setup lang="ts">
import CardBrandBadge from './CardBrandBadge.vue'
import { brandLabel, cvvLength, detectBrand, type CardBrand } from '../utils/card'

const numero = defineModel<string>('numero', { required: true })
const titular = defineModel<string>('titular', { required: true })
const validade = defineModel<string>('validade', { required: true })
const cvv = defineModel<string>('cvv', { required: true })
const parcelas = defineModel<number>('parcelas', { required: true })
defineProps<{
  errors: Partial<Record<'cartaoNumero' | 'titular' | 'validade' | 'cvv', string>>
  parcelasOptions: Array<{ label: string; value: number }>
}>()

/**
 * Enquanto o usuário ainda digita um campo incompleto, não o acusa de erro: a
 * mensagem aparece quando o campo está completo ou quando ele sai do campo
 * (ou tenta enviar, que também tira o foco dele).
 */
type Field = 'numero' | 'titular' | 'validade' | 'cvv'
const focused = ref<Field | null>(null)
const complete = computed<Record<Field, boolean>>(() => ({
  numero: numero.value.replace(/\D/g, '').length >= 13,
  titular: titular.value.trim().length >= 3,
  validade: validade.value.length === 5,
  cvv: cvv.value.length === cvvLength(brand.value),
}))
const show = (field: Field, error?: string) =>
  Boolean(error) && (focused.value !== field || complete.value[field])

/** A bandeira aparece já nos primeiros dígitos, pelo BIN do cartão. */
const brand = computed<CardBrand>(() => detectBrand(numero.value))
const accepted: CardBrand[] = ['visa', 'mastercard', 'elo', 'hipercard', 'amex', 'diners']
</script>

<template>
  <div class="space-y-4" data-testid="cartao">
    <div>
      <label class="block text-sm font-bold" for="cartao-numero">Número do cartão</label>
      <div class="relative mt-1">
        <UiInput
          id="cartao-numero"
          v-model="numero"
          mask="card"
          placeholder="0000 0000 0000 0000"
          autocomplete="cc-number"
          class="pr-24"
          data-testid="cartao-numero"
          @focus="focused = 'numero'"
          @blur="focused = null"
        />
        <span class="pointer-events-none absolute inset-y-0 right-2 flex items-center">
          <CardBrandBadge :brand="brand" />
        </span>
      </div>
      <p
        class="mt-1 min-h-5 text-xs"
        :class="
          brand === 'unknown'
            ? 'text-[var(--color-muted)]'
            : 'font-bold text-[var(--color-primary)]'
        "
        role="status"
        aria-live="polite"
        data-testid="cartao-bandeira"
      >
        <template v-if="brand === 'unknown'"
          >Digite o número: a bandeira é identificada na hora.</template
        >
        <template v-else>Bandeira identificada: {{ brandLabel[brand] }}</template>
      </p>
      <p v-if="show('numero', errors.cartaoNumero)" class="text-xs text-[var(--color-danger)]">
        {{ errors.cartaoNumero }}
      </p>
      <div class="mt-2 flex flex-wrap gap-1.5" aria-label="Bandeiras aceitas">
        <span
          v-for="item in accepted"
          :key="item"
          class="transition-opacity"
          :class="brand === 'unknown' || brand === item ? 'opacity-100' : 'opacity-30'"
        >
          <CardBrandBadge :brand="item" size="sm" />
        </span>
      </div>
    </div>

    <div>
      <label class="block text-sm font-bold" for="cartao-titular">Nome impresso no cartão</label>
      <UiInput
        id="cartao-titular"
        v-model="titular"
        class="mt-1 uppercase"
        placeholder="COMO ESTÁ NO CARTÃO"
        autocomplete="cc-name"
        data-testid="cartao-titular"
        @focus="focused = 'titular'"
        @blur="focused = null"
      />
      <p v-if="show('titular', errors.titular)" class="text-xs text-[var(--color-danger)]">
        {{ errors.titular }}
      </p>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-bold" for="cartao-validade">Validade</label>
        <UiInput
          id="cartao-validade"
          v-model="validade"
          mask="expiry"
          placeholder="MM/AA"
          autocomplete="cc-exp"
          class="mt-1"
          data-testid="cartao-validade"
          @focus="focused = 'validade'"
          @blur="focused = null"
        />
        <p v-if="show('validade', errors.validade)" class="text-xs text-[var(--color-danger)]">
          {{ errors.validade }}
        </p>
      </div>
      <div>
        <label class="block text-sm font-bold" for="cartao-cvv">
          CVV
          <span class="font-normal text-[var(--color-muted)]"
            >({{ cvvLength(brand) }} dígitos)</span
          >
        </label>
        <UiInput
          id="cartao-cvv"
          v-model="cvv"
          type="password"
          :placeholder="'•'.repeat(cvvLength(brand))"
          autocomplete="cc-csc"
          inputmode="numeric"
          :maxlength="cvvLength(brand)"
          class="mt-1"
          data-testid="cartao-cvv"
          @focus="focused = 'cvv'"
          @blur="focused = null"
        />
        <p v-if="show('cvv', errors.cvv)" class="text-xs text-[var(--color-danger)]">
          {{ errors.cvv }}
        </p>
      </div>
    </div>

    <div v-if="parcelasOptions.length > 1">
      <label class="block text-sm font-bold" for="cartao-parcelas">Parcelas</label>
      <select
        id="cartao-parcelas"
        v-model.number="parcelas"
        class="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
        data-testid="cartao-parcelas"
      >
        <option v-for="option in parcelasOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>
  </div>
</template>
