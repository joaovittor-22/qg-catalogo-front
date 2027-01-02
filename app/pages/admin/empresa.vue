<script setup lang="ts">
import {
  CheckCircle2Icon,
  PencilIcon,
  PlusIcon,
  SaveIcon,
  StoreIcon,
  Trash2Icon,
  XIcon,
} from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import type { components } from '../../../shared/api/generated/schema'
import { companySchema, type CompanyForm } from '~/features/company/schemas/company'
import { DEFAULT_TIMEZONE, timezoneOptions } from '~/features/company/timezones'
import SearchVisibility from '~/features/company/components/SearchVisibility.vue'
import NotificationSettings from '~/features/notifications/components/NotificationSettings.vue'

type Company = components['schemas']['EmpresaResponse']
type CompanyRequest = components['schemas']['EmpresaRequest']
type EditableHour = { diaSemana: number; aberto: boolean; abreAs: string; fechaAs: string }
type EditablePayment = { tipo: string; ativo: boolean; chavePix: string }
definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Dados da empresa — ${BRAND}` })

const editing = ref(false)
const saving = ref(false)
const feedback = ref('')
const { data: company, status, error, refresh } = await useFetch<Company>('/api/admin/empresa')
const initialValues: CompanyForm = {
  nomeFantasia: '',
  razaoSocial: '',
  cnpj: '',
  descricao: '',
  logoUrl: '',
  whatsapp: '',
  telefone: '',
  email: '',
  instagram: '',
  cep: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  pedidoMinimo: 0,
  freteGratisAPartir: 0,
  aceitaRetirada: false,
  tempoEstimadoMin: 0,
  tempoEstimadoMax: 0,
}
const { errors, defineField, handleSubmit, resetForm } = useForm<CompanyForm>({
  validationSchema: toTypedSchema(companySchema),
  initialValues,
})
const fields = Object.fromEntries(
  Object.keys(initialValues).map((key) => [key, defineField(key as keyof CompanyForm)[0]]),
) as { [K in keyof CompanyForm]: Ref<CompanyForm[K]> }

// Preenche o endereco da loja a partir do CEP, como no checkout do cliente.
const {
  buscando: buscandoCep,
  erro: erroCep,
  observar: observarCep,
} = useCepLookup((endereco) => {
  if (endereco.rua) fields.rua.value = endereco.rua
  if (endereco.bairro) fields.bairro.value = endereco.bairro
  if (endereco.cidade) fields.cidade.value = endereco.cidade
  if (endereco.uf) fields.uf.value = endereco.uf
})
observarCep(fields.cep)

function valuesFrom(data?: Company): CompanyForm {
  return {
    nomeFantasia: data?.nomeFantasia ?? '',
    razaoSocial: data?.razaoSocial ?? '',
    cnpj: data?.cnpj ?? '',
    descricao: data?.descricao ?? '',
    logoUrl: data?.logoUrl ?? '',
    whatsapp: data?.whatsapp ?? '',
    telefone: data?.telefone ?? '',
    email: data?.email ?? '',
    instagram: data?.instagram ?? '',
    cep: data?.cep ?? '',
    rua: data?.rua ?? '',
    numero: data?.numero ?? '',
    complemento: data?.complemento ?? '',
    bairro: data?.bairro ?? '',
    cidade: data?.cidade ?? '',
    uf: data?.uf ?? '',
    pedidoMinimo: data?.pedidoMinimo ?? 0,
    freteGratisAPartir: data?.freteGratisAPartir ?? 0,
    aceitaRetirada: data?.aceitaRetirada ?? false,
    tempoEstimadoMin: data?.tempoEstimadoMin ?? 0,
    tempoEstimadoMax: data?.tempoEstimadoMax ?? 0,
  }
}
const dayLabels = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const hours = ref<EditableHour[]>([])
const timezone = ref(DEFAULT_TIMEZONE)
const timezones = computed(() => timezoneOptions(company.value?.fuso))
const payments = ref<EditablePayment[]>([])
/** A API usa "HH:mm:ss"; o campo de hora mostra "HH:mm". */
function formatTime(value?: string): string {
  return value ? value.slice(0, 5) : ''
}
function parseTime(value: string): string | undefined {
  return value ? `${value.slice(0, 5)}:00` : undefined
}
function resetRelated(data?: Company) {
  timezone.value = data?.fuso || DEFAULT_TIMEZONE
  hours.value = dayLabels.map((_, index) => {
    const source = data?.horarios?.find((item) => item.diaSemana === index + 1)
    return {
      diaSemana: index + 1,
      aberto: source?.aberto ?? false,
      abreAs: formatTime(source?.abreAs),
      fechaAs: formatTime(source?.fechaAs),
    }
  })
  payments.value =
    data?.formasPagamento?.map((item) => ({
      tipo: item.tipo ?? '',
      ativo: item.ativo ?? false,
      chavePix: item.chavePix ?? '',
    })) ?? []
}
watch(
  company,
  (value) => {
    resetForm({ values: valuesFrom(value) })
    resetRelated(value)
  },
  { immediate: true },
)
function cancel() {
  resetForm({ values: valuesFrom(company.value) })
  resetRelated(company.value)
  editing.value = false
}
const save = handleSubmit(async (values) => {
  if (!company.value || saving.value) return
  if (hours.value.some((item) => item.aberto && (!item.abreAs || !item.fechaAs))) {
    feedback.value = 'Informe abertura e fechamento para todos os dias marcados como abertos.'
    return
  }
  saving.value = true
  feedback.value = ''
  try {
    const body: CompanyRequest = {
      ...company.value,
      ...values,
      nomeFantasia: values.nomeFantasia,
      fuso: timezone.value,
      horarios: hours.value.map((item) => ({
        diaSemana: item.diaSemana,
        aberto: item.aberto,
        abreAs: parseTime(item.abreAs),
        fechaAs: parseTime(item.fechaAs),
      })),
      formasPagamento: payments.value
        .filter((item) => item.tipo.trim())
        .map((item) => ({
          tipo: item.tipo.trim(),
          ativo: item.ativo,
          chavePix: item.chavePix.trim() || undefined,
        })),
    }
    company.value = await $fetch<Company>('/api/admin/empresa', { method: 'PUT', body })
    editing.value = false
    feedback.value = 'Dados atualizados com sucesso.'
  } finally {
    saving.value = false
  }
})
async function toggleStore() {
  if (!company.value || saving.value) return
  saving.value = true
  try {
    company.value = await $fetch<Company>('/api/admin/empresa/status', {
      method: 'PATCH',
      body: { lojaAberta: !company.value.lojaAberta },
    })
  } finally {
    saving.value = false
  }
}
const groups = [
  {
    title: 'Identidade',
    keys: [
      ['nomeFantasia', 'Nome fantasia'],
      ['razaoSocial', 'Razão social'],
      ['cnpj', 'CNPJ'],
      ['descricao', 'Descrição'],
      ['logoUrl', 'URL do logo'],
    ],
  },
  {
    title: 'Contato e pedidos',
    keys: [
      ['whatsapp', 'WhatsApp'],
      ['telefone', 'Telefone'],
      ['email', 'E-mail'],
      ['instagram', 'Instagram'],
    ],
  },
  {
    title: 'Endereço da loja',
    keys: [
      ['cep', 'CEP'],
      ['rua', 'Rua / Avenida'],
      ['numero', 'Número'],
      ['complemento', 'Complemento'],
      ['bairro', 'Bairro'],
      ['cidade', 'Cidade'],
      ['uf', 'UF'],
    ],
  },
] as const
function fieldMask(key: string) {
  if (key === 'cep') return 'cep' as const
  if (key === 'whatsapp' || key === 'telefone') return 'phone' as const
  return undefined
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Configurações"
      title="Dados da empresa"
      description="Informações exibidas no cardápio e usadas na operação."
    >
      <template #actions
        ><UiButton v-if="!editing" @click="editing = true"
          ><PencilIcon :size="17" />Editar dados</UiButton
        ><template v-else
          ><UiButton variant="outline" @click="cancel"><XIcon :size="17" />Cancelar</UiButton
          ><UiButton :disabled="saving" @click="save"
            ><SaveIcon :size="17" />Salvar</UiButton
          ></template
        ></template
      >
    </PageHeader>
    <AdminListSkeleton v-if="status === 'pending'" />
    <ErrorState v-else-if="error" title="Não foi possível carregar a empresa" @retry="refresh" />
    <form v-else class="space-y-4" @submit.prevent="save">
      <p
        v-if="feedback"
        class="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
      >
        <CheckCircle2Icon :size="18" />{{ feedback }}
      </p>
      <div class="grid gap-4 xl:grid-cols-2">
        <UiCard v-for="group in groups" :key="group.title" class="space-y-4">
          <h2 class="font-[var(--font-display)] text-xl font-bold">{{ group.title }}</h2>
          <label v-for="item in group.keys" :key="item[0]" class="block text-sm font-bold"
            >{{ item[1]
            }}<UiTextarea
              v-if="item[0] === 'descricao'"
              v-model="fields[item[0]].value"
              class="mt-1"
              :mask="fieldMask(item[0])"
              :disabled="!editing"
            /><UiInput
              v-else
              v-model="fields[item[0]].value"
              class="mt-1"
              :disabled="!editing"
            /><span
              v-if="item[0] === 'cep' && buscandoCep"
              class="text-xs text-[var(--color-muted)]"
              role="status"
              >Buscando endereço…</span
            ><span
              v-else-if="item[0] === 'cep' && erroCep"
              class="text-xs text-[var(--color-danger)]"
              >{{ erroCep }}</span
            ><span v-if="errors[item[0]]" class="text-xs text-[var(--color-danger)]">{{
              errors[item[0]]
            }}</span></label
          >
        </UiCard>
        <UiCard class="space-y-4"
          ><h2 class="font-[var(--font-display)] text-xl font-bold">Operação</h2>
          <div
            class="flex items-center justify-between rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-3"
          >
            <div>
              <strong class="flex items-center gap-2"
                ><StoreIcon :size="18" />Loja
                {{ company?.lojaAberta ? 'aberta' : 'pausada' }}</strong
              >
              <p class="text-xs text-[var(--color-muted)]">Controla o recebimento de pedidos.</p>
            </div>
            <UiButton
              size="sm"
              :variant="company?.lojaAberta ? 'outline' : 'primary'"
              :disabled="saving"
              @click="toggleStore"
              >{{ company?.lojaAberta ? 'Pausar' : 'Abrir' }}</UiButton
            >
          </div>
          <label class="block text-sm font-bold"
            >Pedido mínimo<UiInput
              v-model="fields.pedidoMinimo.value"
              mask="currency"
              type="number"
              class="mt-1"
              :disabled="!editing"
          /></label>
          <label class="block text-sm font-bold"
            >Frete grátis a partir de<UiInput
              v-model="fields.freteGratisAPartir.value"
              mask="currency"
              type="number"
              class="mt-1"
              :disabled="!editing"
          /></label>
          <label class="flex min-h-11 items-center gap-3 font-bold"
            ><input
              v-model="fields.aceitaRetirada.value"
              type="checkbox"
              :disabled="!editing"
            />Aceitar retirada no local</label
          >
          <div class="grid grid-cols-2 gap-3">
            <label class="block text-sm font-bold"
              >Tempo mínimo<UiInput
                v-model="fields.tempoEstimadoMin.value"
                type="number"
                class="mt-1"
                :disabled="!editing"
            /></label>
            <label class="block text-sm font-bold"
              >Tempo máximo<UiInput
                v-model="fields.tempoEstimadoMax.value"
                type="number"
                class="mt-1"
                :disabled="!editing"
            /></label>
          </div>
        </UiCard>
        <UiCard class="space-y-4">
          <div>
            <h2 class="font-[var(--font-display)] text-xl font-bold">Horários</h2>
            <p class="text-sm text-[var(--color-muted)]">
              Fora destes horários o cardápio fica no ar, mas não aceita pedidos.
            </p>
          </div>
          <label class="block text-sm font-bold"
            >Fuso horário da loja
            <select
              v-model="timezone"
              :disabled="!editing"
              data-testid="empresa-fuso"
              class="mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-normal"
            >
              <option v-for="option in timezones" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
            <span class="mt-1 block font-normal text-[var(--color-muted)]"
              >Os horários abaixo são a hora local da loja neste fuso.</span
            ></label
          >
          <div
            v-for="(item, index) in hours"
            :key="item.diaSemana"
            class="grid grid-cols-[1fr_auto] items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-3 sm:grid-cols-[1fr_auto_8rem_8rem]"
          >
            <strong>{{ dayLabels[index] }}</strong>
            <label class="flex items-center gap-2 text-sm"
              ><input v-model="item.aberto" type="checkbox" :disabled="!editing" />Aberto</label
            >
            <input
              v-model="item.abreAs"
              type="time"
              :disabled="!editing || !item.aberto"
              :aria-label="`Abertura de ${dayLabels[index]}`"
              class="min-h-11 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            />
            <input
              v-model="item.fechaAs"
              type="time"
              :disabled="!editing || !item.aberto"
              :aria-label="`Fechamento de ${dayLabels[index]}`"
              class="min-h-11 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            />
          </div>
        </UiCard>
        <UiCard class="space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="font-[var(--font-display)] text-xl font-bold">Formas de pagamento</h2>
              <p class="text-sm text-[var(--color-muted)]">
                Opções devolvidas pela loja no checkout.
              </p>
            </div>
            <UiButton
              v-if="editing"
              size="sm"
              variant="outline"
              @click="payments.push({ tipo: '', ativo: true, chavePix: '' })"
              ><PlusIcon :size="16" />Adicionar</UiButton
            >
          </div>
          <p
            v-if="!payments.length"
            class="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] p-4 text-sm text-[var(--color-muted)]"
          >
            Nenhuma forma de pagamento cadastrada.
          </p>
          <div
            v-for="(item, index) in payments"
            :key="index"
            class="grid grid-cols-[1fr_auto] gap-3 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-3"
          >
            <label class="text-sm font-bold"
              >Tipo<UiInput v-model="item.tipo" class="mt-1" :disabled="!editing"
            /></label>
            <label class="flex items-center gap-2 text-sm font-bold"
              ><input v-model="item.ativo" type="checkbox" :disabled="!editing" />Ativa</label
            >
            <label class="text-sm font-bold"
              >Chave Pix, quando aplicável<UiInput
                v-model="item.chavePix"
                class="mt-1"
                :disabled="!editing"
            /></label>
            <UiButton
              v-if="editing"
              size="icon"
              variant="ghost"
              aria-label="Remover forma de pagamento"
              @click="payments.splice(index, 1)"
              ><Trash2Icon :size="17"
            /></UiButton>
          </div>
        </UiCard>
      </div>
    </form>
    <SearchVisibility class="mt-4" />
    <NotificationSettings class="mt-4" />
  </div>
</template>
