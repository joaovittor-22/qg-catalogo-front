<script setup lang="ts">
import type { components } from '../../../../shared/api/generated/schema'
import CopyField from './CopyField.vue'

/** O cupom da loja para indicar outras, e quantos descontos ela já ganhou. */
const props = defineProps<{ referral: components['schemas']['IndicacaoResponse'] }>()

const siteUrl = useSiteUrl()
const link = computed(() => `${siteUrl}/cadastro?cupom=${props.referral.codigo}`)
const available = computed(() => props.referral.descontosDisponiveis ?? 0)
</script>

<template>
  <section aria-labelledby="indicacao-titulo">
    <h2 id="indicacao-titulo" class="mb-3 font-[var(--font-display)] text-xl font-bold">
      Indique uma loja
    </h2>
    <UiCard class="grid gap-6 md:grid-cols-2" data-testid="indicacao">
      <div class="space-y-3">
        <p>
          A loja que se cadastrar com o seu cupom ganha o
          <strong>primeiro mês grátis</strong> do plano {{ referral.plano }}, e você ganha
          <strong>{{ referral.descontoPercentual }}% de desconto</strong> em uma mensalidade.
        </p>
        <p class="text-sm text-[var(--color-muted)]">
          Vale um desconto por mensalidade. O preço promocional do primeiro mês não se soma: o
          desconto fica guardado para a próxima.
        </p>
        <dl class="flex gap-8 text-sm">
          <div>
            <dt class="text-[var(--color-muted)]">Lojas indicadas</dt>
            <dd class="text-2xl font-extrabold" data-testid="indicacao-lojas">
              {{ referral.lojasIndicadas ?? 0 }}
            </dd>
          </div>
          <div>
            <dt class="text-[var(--color-muted)]">
              {{ available === 1 ? 'Desconto guardado' : 'Descontos guardados' }}
            </dt>
            <dd class="text-2xl font-extrabold" data-testid="indicacao-descontos">
              {{ available }}
            </dd>
          </div>
        </dl>
      </div>
      <div class="space-y-3">
        <div>
          <p class="text-sm font-bold">Seu cupom</p>
          <p class="text-3xl font-extrabold tracking-widest" data-testid="indicacao-cupom">
            {{ referral.codigo }}
          </p>
        </div>
        <CopyField
          label="Link de cadastro com o cupom"
          :value="link"
          button="Copiar link"
          testid="indicacao-link"
        />
      </div>
    </UiCard>
  </section>
</template>
