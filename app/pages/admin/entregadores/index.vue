<script setup lang="ts">
import { BikeIcon, KeyRoundIcon, PencilIcon, PlusIcon, ShieldCheckIcon } from '@lucide/vue'
import { FetchError } from 'ofetch'
import type { components } from '../../../../shared/api/generated/schema'
import { useAuth } from '~/features/auth/composables/useAuth'
import { formatPhone } from '~/utils/phone'
import { PASSWORD_MESSAGE, isStrongPassword } from '~/utils/password'

type Courier = components['schemas']['EntregadorResponse']
type AppAccess = components['schemas']['AcessoAppResponse']
type DeliveryCodeConfig = components['schemas']['CodigoEntregaConfig']

definePageMeta({ layout: 'admin', middleware: 'auth' })

const {
  data: couriers,
  status,
  error,
  refresh,
} = await useFetch<Courier[]>('/api/admin/entregadores')
const { data: access } = await useFetch<AppAccess>('/api/admin/entregadores/acesso-app')
const { user } = useAuth()
/** A loja pública não vende nem entrega: o código não se aplica. */
const publicStore = computed(() => user.value?.tipoLoja === 'PUBLICA')
const { data: deliveryCode } = await useFetch<DeliveryCodeConfig>(
  '/api/admin/entregadores/codigo-entrega',
)
const savingCode = ref(false)
const codeError = ref('')

async function setDeliveryCode(ativo: boolean) {
  if (savingCode.value) return
  savingCode.value = true
  codeError.value = ''
  try {
    deliveryCode.value = await $fetch<DeliveryCodeConfig>(
      '/api/admin/entregadores/codigo-entrega',
      { method: 'PUT', body: { ativo } },
    )
  } catch {
    codeError.value = 'Não foi possível salvar. Tente novamente.'
  } finally {
    savingCode.value = false
  }
}

const editingId = ref<number>()
const form = reactive({ nome: '', username: '', cpf: '', email: '', telefone: '', senha: '' })
const busy = ref(false)
const feedback = ref<{ tone: 'success' | 'danger'; text: string }>()
const deactivating = ref<Courier>()

function formatCpf(value?: string) {
  const digits = (value ?? '').replace(/\D/g, '').slice(0, 11)
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2')
}

const removedOn = (courier: Courier) =>
  courier.contaExcluidaEm
    ? new Date(courier.contaExcluidaEm).toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
      })
    : ''

function reset() {
  editingId.value = undefined
  Object.assign(form, { nome: '', username: '', cpf: '', email: '', telefone: '', senha: '' })
}

function edit(courier: Courier) {
  editingId.value = courier.id
  feedback.value = undefined
  Object.assign(form, {
    nome: courier.nome ?? '',
    username: courier.username ?? '',
    cpf: formatCpf(courier.cpf),
    email: courier.email ?? '',
    telefone: courier.telefone ? formatPhone(courier.telefone) : '',
    senha: '',
  })
}

function failure(error: unknown): string {
  const status = error instanceof FetchError ? error.statusCode : undefined
  if (status === 400)
    return 'Revise os campos: a senha precisa seguir as regras e o usuário de ao menos uma letra.'
  if (status === 422)
    return 'CPF inválido ou dados já usados por outro entregador (CPF, celular, e-mail ou usuário).'
  return 'Não foi possível salvar. Tente novamente.'
}

async function save() {
  if (!form.nome.trim() || busy.value) return
  if ((!editingId.value || form.senha) && !isStrongPassword(form.senha)) {
    feedback.value = { tone: 'danger', text: `Senha: ${PASSWORD_MESSAGE}` }
    return
  }
  busy.value = true
  feedback.value = undefined
  const body = {
    nome: form.nome.trim(),
    username: form.username.trim() || undefined,
    cpf: form.cpf.trim() || undefined,
    email: form.email.trim() || undefined,
    telefone: form.telefone.trim() || undefined,
    senha: form.senha || undefined,
  }
  try {
    const saved = editingId.value
      ? await $fetch<Courier>(`/api/admin/entregadores/${editingId.value}`, { method: 'PUT', body })
      : await $fetch<Courier>('/api/admin/entregadores', { method: 'POST', body })
    feedback.value = {
      tone: 'success',
      text: editingId.value
        ? `${saved.nome} atualizado.`
        : `${saved.nome} cadastrado. ID de acesso: ${saved.codigo}`,
    }
    reset()
    await refresh()
  } catch (error) {
    feedback.value = { tone: 'danger', text: failure(error) }
  } finally {
    busy.value = false
  }
}

async function setActive(courier: Courier, ativo: boolean, confirmar = false) {
  busy.value = true
  try {
    await $fetch(`/api/admin/entregadores/${courier.id}/ativo`, {
      method: 'PATCH',
      body: { ativo },
      query: confirmar ? { confirmar: true } : {},
    })
    deactivating.value = undefined
    await refresh()
  } catch (error) {
    // RF-A12: com corrida em andamento a API pede confirmação.
    if (error instanceof FetchError && error.statusCode === 409) deactivating.value = courier
    else feedback.value = { tone: 'danger', text: 'Não foi possível alterar o acesso.' }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Entrega"
      title="Entregadores"
      description="Quem pode entrar no app de entregas desta loja. Só a loja cadastra o entregador."
    />

    <p
      class="mb-5 rounded-xl bg-[var(--color-surface-muted)] p-3 text-sm text-[var(--color-muted)]"
      data-testid="aviso-termos-entregador"
    >
      No primeiro acesso ao app, o entregador marca que leu e aceita os termos de uso; sem isso, não
      entra. Se ele excluir a própria conta, os dados dele saem <strong>desta loja</strong> (e só
      dela): fica um registro inativo e anônimo, só com o histórico das entregas. Você é a
      responsável pelos dados dos entregadores que cadastra.
    </p>

    <UiCard class="mb-5 flex flex-wrap items-center gap-4">
      <span
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
        ><KeyRoundIcon :size="20"
      /></span>
      <div class="min-w-0 flex-1">
        <p class="text-sm text-[var(--color-muted)]">Código da empresa no app</p>
        <p class="font-[var(--font-display)] text-2xl font-extrabold tracking-[0.12em]">
          {{ access?.codigoEmpresa ?? '—' }}
        </p>
      </div>
      <p class="max-w-md text-sm text-[var(--color-muted)]">
        No app, o entregador informa este código, um identificador (ID, celular, CPF, e-mail ou
        usuário) e a senha.
      </p>
    </UiCard>

    <UiCard
      v-if="deliveryCode && !publicStore"
      class="mb-5 flex items-start gap-4"
      data-testid="codigo-entrega"
    >
      <span
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
        ><ShieldCheckIcon :size="20" aria-hidden="true"
      /></span>
      <div class="min-w-0 flex-1">
        <p class="font-bold">Código de confirmação na entrega</p>
        <p class="mt-1 text-sm text-[var(--color-muted)]">
          O cliente recebe um código de 4 números na página do pedido e informa ao entregador quando
          receber. O entregador só conclui a entrega digitando esse código no app.
        </p>
        <p class="mt-1 text-sm text-[var(--color-muted)]">
          Antes de ligar, peça para os entregadores atualizarem o app. Se o cliente não achar o
          código, ele também aparece no pedido, aqui no painel.
        </p>
        <p v-if="codeError" role="alert" class="mt-1 text-sm text-[var(--color-danger)]">
          {{ codeError }}
        </p>
      </div>
      <UiSwitch
        :model-value="deliveryCode.ativo"
        aria-label="Exigir código de confirmação na entrega"
        :disabled="savingCode"
        data-testid="codigo-entrega-ativo"
        @update:model-value="setDeliveryCode"
      />
    </UiCard>

    <div class="grid items-start gap-5 xl:grid-cols-[1fr_24rem]">
      <div>
        <AdminListSkeleton v-if="status === 'pending'" />
        <ErrorState
          v-else-if="error"
          title="Não foi possível carregar os entregadores"
          @retry="refresh"
        />
        <EmptyState
          v-else-if="!couriers?.length"
          title="Nenhum entregador cadastrado"
          description="Cadastre o primeiro para ele entrar no app."
          ><BikeIcon class="mx-auto"
        /></EmptyState>
        <div v-else class="space-y-3">
          <UiCard
            v-for="courier in couriers"
            :key="courier.id"
            class="flex flex-wrap items-center gap-4"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <strong class="text-lg">{{ courier.nome }}</strong>
                <UiBadge v-if="courier.contaExcluidaEm" tone="neutral">Dados removidos</UiBadge>
                <UiBadge v-else :tone="courier.ativo ? 'success' : 'neutral'">{{
                  courier.ativo ? 'Ativo' : 'Desativado'
                }}</UiBadge>
                <UiBadge v-if="courier.emCorrida" tone="warning">Em entrega</UiBadge>
              </div>
              <p class="mt-1 text-sm">
                ID de acesso <strong class="tracking-[0.08em]">{{ courier.codigo }}</strong>
              </p>
              <p
                v-if="courier.contaExcluidaEm"
                class="mt-1 text-sm text-[var(--color-muted)]"
                :data-testid="`removido-${courier.id}`"
              >
                Dados removidos a pedido do entregador em {{ removedOn(courier) }}. Para ele voltar,
                cadastre-o de novo.
              </p>
              <p v-else class="mt-1 truncate text-sm text-[var(--color-muted)]">
                {{
                  [
                    courier.telefone && formatPhone(courier.telefone),
                    courier.username && `@${courier.username}`,
                    courier.email,
                    courier.cpf && formatCpf(courier.cpf),
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Sem outros identificadores'
                }}
              </p>
            </div>
            <div v-if="!courier.contaExcluidaEm" class="flex gap-2">
              <UiButton variant="outline" size="sm" :disabled="busy" @click="edit(courier)">
                <PencilIcon :size="16" />Editar
              </UiButton>
              <UiButton
                :variant="courier.ativo ? 'ghost' : 'secondary'"
                size="sm"
                :disabled="busy"
                @click="setActive(courier, !courier.ativo)"
              >
                {{ courier.ativo ? 'Desativar' : 'Reativar' }}
              </UiButton>
            </div>
          </UiCard>
        </div>
      </div>

      <UiCard>
        <form class="space-y-3" @submit.prevent="save">
          <h2 class="font-[var(--font-display)] text-xl font-bold">
            {{ editingId ? 'Editar entregador' : 'Novo entregador' }}
          </h2>
          <label class="block text-sm font-bold"
            >Nome<UiInput v-model="form.nome" class="mt-1" autocomplete="off"
          /></label>
          <label class="block text-sm font-bold"
            >Celular<UiInput
              v-model="form.telefone"
              mask="phone"
              class="mt-1"
              inputmode="tel"
              placeholder="(00) 00000-0000"
          /></label>
          <label class="block text-sm font-bold"
            >CPF<UiInput
              :model-value="form.cpf"
              class="mt-1"
              inputmode="numeric"
              placeholder="000.000.000-00"
              @update:model-value="form.cpf = formatCpf(String($event ?? ''))"
          /></label>
          <label class="block text-sm font-bold"
            >E-mail<UiInput v-model="form.email" type="email" class="mt-1" autocomplete="off"
          /></label>
          <label class="block text-sm font-bold"
            >Usuário<UiInput
              v-model="form.username"
              class="mt-1"
              autocomplete="off"
              autocapitalize="none"
              placeholder="ex.: carlos.moto"
          /></label>
          <label class="block text-sm font-bold"
            >{{ editingId ? 'Nova senha (opcional)' : 'Senha inicial'
            }}<UiInput
              v-model="form.senha"
              type="password"
              class="mt-1"
              autocomplete="new-password"
          /></label>
          <PasswordRules :password="form.senha" />
          <p class="text-xs text-[var(--color-muted)]">
            Só o nome e a senha são obrigatórios. O ID de acesso é gerado pelo sistema; os demais
            campos são formas extras de entrar.
          </p>
          <p
            v-if="feedback"
            :role="feedback.tone === 'danger' ? 'alert' : 'status'"
            class="text-sm font-bold"
            :class="
              feedback.tone === 'danger'
                ? 'text-[var(--color-danger)]'
                : 'text-[var(--color-success)]'
            "
          >
            {{ feedback.text }}
          </p>
          <div class="flex gap-2">
            <UiButton type="submit" class="flex-1" :disabled="busy || !form.nome.trim()">
              <PlusIcon v-if="!editingId" :size="17" />{{ editingId ? 'Salvar' : 'Cadastrar' }}
            </UiButton>
            <UiButton v-if="editingId" variant="ghost" :disabled="busy" @click="reset"
              >Cancelar</UiButton
            >
          </div>
        </form>
      </UiCard>
    </div>

    <UiDialog
      :open="Boolean(deactivating)"
      title="Entregador em entrega"
      :description="`${deactivating?.nome ?? 'Este entregador'} está com uma entrega em andamento. Desativar agora tira o acesso dele ao app no meio do caminho.`"
      @update:open="!$event && (deactivating = undefined)"
    >
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="deactivating = undefined">Manter ativo</UiButton>
        <UiButton
          variant="danger"
          :disabled="busy"
          @click="deactivating && setActive(deactivating, false, true)"
          >Desativar mesmo assim</UiButton
        >
      </div>
    </UiDialog>
  </div>
</template>
