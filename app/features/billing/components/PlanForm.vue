<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { formatCurrency } from '~/utils/currency'
import { planSchema, type PlanForm } from '../schemas'

const props = defineProps<{
  initial: PlanForm
  saving: boolean
  message: string
  submitLabel: string
}>()
const emit = defineEmits<{ submit: [values: PlanForm] }>()

const { errors, defineField, handleSubmit, values } = useForm<PlanForm>({
  validationSchema: toTypedSchema(planSchema),
  initialValues: props.initial,
})
const [nome] = defineField('nome')
const [descricao] = defineField('descricao')
const [ilimitado] = defineField('ilimitado')
const [limite] = defineField('limitePedidosMes')
const [dominio] = defineField('dominioProprio')
const [cores] = defineField('personalizacaoCores')
const [ativo] = defineField('ativo')
const [mensal] = defineField('mensal')
const [valorMensal] = defineField('valorMensal')
const [anual] = defineField('anual')
const [valorAnual] = defineField('valorAnual')
const [promocao] = defineField('promocao')
const [primeiroMes] = defineField('primeiroMesPercentual')
const [indicacao] = defineField('indicacao')
const [descontoIndicacao] = defineField('indicacaoDescontoPercentual')

const gratuito = props.initial.gratuito
/** O anual dividido por 12, para o super admin ver quanto fica por mês e quanto economiza. */
const annualHint = computed(() => {
  if (!values.anual || !values.valorAnual) return ''
  const monthly = formatCurrency(values.valorAnual / 12)
  if (values.mensal && values.valorMensal) {
    const saving = Math.round((1 - values.valorAnual / (12 * values.valorMensal)) * 100)
    if (saving > 0) return `Equivale a ${monthly}/mês, ${saving}% mais barato que o mensal.`
  }
  return `Equivale a ${monthly}/mês.`
})
/** Em reais, o que o percentual quer dizer: é onde "paga 30%" e "30% de desconto" se confundem. */
const inReais = (percent?: number | null) =>
  values.valorMensal && percent && percent > 0 && percent < 100
    ? formatCurrency((values.valorMensal * percent) / 100)
    : ''
const firstMonthHint = computed(() => inReais(values.primeiroMesPercentual))
const referralHint = computed(() =>
  inReais(values.indicacaoDescontoPercentual ? 100 - values.indicacaoDescontoPercentual : null),
)
const submit = handleSubmit((form) => emit('submit', form))
</script>

<template>
  <form class="mx-auto max-w-3xl space-y-5" novalidate @submit.prevent="submit">
    <p
      v-if="message"
      role="alert"
      class="rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
    >
      {{ message }}
    </p>

    <UiCard class="space-y-4">
      <h2 class="font-[var(--font-display)] text-xl font-bold">Identificação</h2>
      <label class="block text-sm font-bold"
        >Nome do plano<UiInput v-model="nome" class="mt-1" data-testid="plano-nome" /><span
          v-if="errors.nome"
          class="text-xs font-normal text-[var(--color-danger)]"
          >{{ errors.nome }}</span
        ></label
      >
      <label class="block text-sm font-bold"
        >Descrição<UiTextarea
          v-model="descricao"
          class="mt-1"
          placeholder="Para quem é este plano"
          data-testid="plano-descricao"
        /><span v-if="errors.descricao" class="text-xs font-normal text-[var(--color-danger)]">{{
          errors.descricao
        }}</span></label
      >
    </UiCard>

    <UiCard class="space-y-4">
      <h2 class="font-[var(--font-display)] text-xl font-bold">O que o plano inclui</h2>
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold">Pedidos ilimitados</p>
          <p class="text-xs text-[var(--color-muted)]">Sem limite de pedidos por mês.</p>
        </div>
        <UiSwitch
          v-model="ilimitado"
          aria-label="Pedidos ilimitados"
          data-testid="plano-ilimitado"
        />
      </div>
      <label v-if="!ilimitado" class="block text-sm font-bold"
        >Limite de pedidos por mês<UiInput
          :model-value="limite ?? ''"
          type="number"
          class="mt-1"
          placeholder="Ex.: 100"
          data-testid="plano-limite"
          @update:model-value="limite = $event === '' ? null : Number($event)"
        /><span
          v-if="errors.limitePedidosMes"
          class="text-xs font-normal text-[var(--color-danger)]"
          >{{ errors.limitePedidosMes }}</span
        ></label
      >
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold">Domínio próprio</p>
          <p class="text-xs text-[var(--color-muted)]">
            A loja usa o endereço dela, não o da plataforma.
          </p>
        </div>
        <UiSwitch v-model="dominio" aria-label="Domínio próprio" data-testid="plano-dominio" />
      </div>
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold">Personalização de cores</p>
          <p class="text-xs text-[var(--color-muted)]">A loja escolhe as cores do cardápio.</p>
        </div>
        <UiSwitch v-model="cores" aria-label="Personalização de cores" data-testid="plano-cores" />
      </div>
    </UiCard>

    <UiCard class="space-y-4">
      <h2 class="font-[var(--font-display)] text-xl font-bold">Valor</h2>
      <p v-if="gratuito" class="text-sm text-[var(--color-muted)]" data-testid="plano-gratuito">
        O plano gratuito não tem preço: é o plano de toda loja que ainda não assinou nada.
      </p>
      <template v-else>
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-sm font-bold">Assinatura mensal</p>
            <p class="text-xs text-[var(--color-muted)]">A loja paga todo mês.</p>
          </div>
          <UiSwitch
            v-model="mensal"
            aria-label="Oferecer assinatura mensal"
            data-testid="plano-mensal"
          />
        </div>
        <label v-if="mensal" class="block text-sm font-bold"
          >Valor mensal<UiInput
            :model-value="valorMensal ?? ''"
            mask="currency"
            class="mt-1"
            placeholder="R$ 0,00"
            data-testid="plano-valor-mensal"
            @update:model-value="valorMensal = Number($event) || null"
          /><span
            v-if="errors.valorMensal"
            class="text-xs font-normal text-[var(--color-danger)]"
            >{{ errors.valorMensal }}</span
          ></label
        >
        <div
          class="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4"
        >
          <div>
            <p class="text-sm font-bold">Assinatura anual</p>
            <p class="text-xs text-[var(--color-muted)]">
              Uma vez por ano, com parcelamento em até 12x no cartão.
            </p>
          </div>
          <UiSwitch
            v-model="anual"
            aria-label="Oferecer assinatura anual"
            data-testid="plano-anual"
          />
        </div>
        <label v-if="anual" class="block text-sm font-bold"
          >Valor anual<UiInput
            :model-value="valorAnual ?? ''"
            mask="currency"
            class="mt-1"
            placeholder="R$ 0,00"
            data-testid="plano-valor-anual"
            @update:model-value="valorAnual = Number($event) || null"
          /><span v-if="annualHint" class="text-xs font-normal text-[var(--color-muted)]">{{
            annualHint
          }}</span
          ><span
            v-if="errors.valorAnual"
            class="block text-xs font-normal text-[var(--color-danger)]"
            >{{ errors.valorAnual }}</span
          ></label
        >
        <p v-if="errors.mensal" class="text-sm text-[var(--color-danger)]">{{ errors.mensal }}</p>
      </template>
    </UiCard>

    <UiCard v-if="!gratuito && mensal" class="space-y-4">
      <h2 class="font-[var(--font-display)] text-xl font-bold">Promoção e indicação</h2>
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold">Preço promocional no primeiro mês</p>
          <p class="text-xs text-[var(--color-muted)]">
            Para a loja que assina pela primeira vez sem cupom de indicação.
          </p>
        </div>
        <UiSwitch
          v-model="promocao"
          aria-label="Preço promocional no primeiro mês"
          data-testid="plano-promocao"
        />
      </div>
      <label v-if="promocao" class="block text-sm font-bold"
        >Quanto a loja paga, em % do valor mensal<UiInput
          :model-value="primeiroMes ?? ''"
          type="number"
          class="mt-1"
          placeholder="Ex.: 30"
          data-testid="plano-primeiro-mes"
          @update:model-value="primeiroMes = $event === '' ? null : Number($event)"
        /><span
          v-if="firstMonthHint"
          class="text-xs font-normal text-[var(--color-muted)]"
          data-testid="plano-primeiro-mes-valor"
          >A loja paga {{ firstMonthHint }} no primeiro mês.</span
        ><span
          v-if="errors.primeiroMesPercentual"
          class="block text-xs font-normal text-[var(--color-danger)]"
          >{{ errors.primeiroMesPercentual }}</span
        ></label
      >
      <div
        class="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4"
      >
        <div>
          <p class="text-sm font-bold">Cupom de indicação</p>
          <p class="text-xs text-[var(--color-muted)]">
            A loja nova ganha o primeiro mês grátis e quem indicou ganha desconto em uma
            mensalidade.
          </p>
        </div>
        <UiSwitch
          v-model="indicacao"
          aria-label="Cupom de indicação"
          data-testid="plano-indicacao"
        />
      </div>
      <label v-if="indicacao" class="block text-sm font-bold"
        >Desconto de quem indicou, em %<UiInput
          :model-value="descontoIndicacao ?? ''"
          type="number"
          class="mt-1"
          placeholder="Ex.: 50"
          data-testid="plano-desconto-indicacao"
          @update:model-value="descontoIndicacao = $event === '' ? null : Number($event)"
        /><span v-if="referralHint" class="text-xs font-normal text-[var(--color-muted)]"
          >Quem indicou paga {{ referralHint }} em uma mensalidade, por loja indicada.</span
        ><span
          v-if="errors.indicacaoDescontoPercentual"
          class="block text-xs font-normal text-[var(--color-danger)]"
          >{{ errors.indicacaoDescontoPercentual }}</span
        ></label
      >
    </UiCard>

    <UiCard class="flex items-center justify-between gap-3">
      <div>
        <p class="text-sm font-bold">Disponível para contratação</p>
        <p class="text-xs text-[var(--color-muted)]">
          Desativado, o plano some da tela de contratação. Quem já assina continua com ele.
        </p>
      </div>
      <UiSwitch
        v-model="ativo"
        aria-label="Plano disponível"
        :disabled="gratuito"
        data-testid="plano-ativo"
      />
    </UiCard>

    <UiButton type="submit" size="lg" class="w-full" :disabled="saving" data-testid="plano-salvar">
      {{ saving ? 'Salvando…' : submitLabel }}
    </UiButton>
  </form>
</template>
