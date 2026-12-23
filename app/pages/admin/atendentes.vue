<script setup lang="ts">
import { KeyRoundIcon, PencilIcon, PlusIcon, Trash2Icon, UsersIcon } from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'
import { PASSWORD_MESSAGE, isStrongPassword } from '~/utils/password'

type Attendant = components['schemas']['AtendenteResponse']
type Access = components['schemas']['AcessoPainelResponse']

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })

const {
  data: attendants,
  status,
  error,
  refresh,
} = await useFetch<Attendant[]>('/api/admin/atendentes')
const { data: access } = await useFetch<Access>('/api/admin/atendentes/acesso')

const editingId = ref<number>()
const form = reactive({ nome: '', usuario: '', senha: '' })
const busy = ref(false)
const feedback = ref<{ tone: 'success' | 'danger'; text: string }>()
const removing = ref<Attendant>()

function reset() {
  editingId.value = undefined
  Object.assign(form, { nome: '', usuario: '', senha: '' })
}

function edit(attendant: Attendant) {
  editingId.value = attendant.id
  feedback.value = undefined
  Object.assign(form, { nome: attendant.nome ?? '', usuario: attendant.usuario ?? '', senha: '' })
}

async function save() {
  if (busy.value || !form.nome.trim() || !form.usuario.trim()) return
  if ((!editingId.value || form.senha) && !isStrongPassword(form.senha)) {
    feedback.value = { tone: 'danger', text: `Senha: ${PASSWORD_MESSAGE}` }
    return
  }
  busy.value = true
  feedback.value = undefined
  const body = {
    nome: form.nome.trim(),
    usuario: form.usuario.trim(),
    senha: form.senha || undefined,
  }
  try {
    const saved = editingId.value
      ? await $fetch<Attendant>(`/api/admin/atendentes/${editingId.value}`, { method: 'PUT', body })
      : await $fetch<Attendant>('/api/admin/atendentes', { method: 'POST', body })
    feedback.value = {
      tone: 'success',
      text: editingId.value
        ? `${saved.nome} atualizado.`
        : `${saved.nome} cadastrado. Usuário: ${saved.usuario}`,
    }
    reset()
    await refresh()
  } catch (failure) {
    feedback.value = {
      tone: 'danger',
      text: errorMessage(
        failure,
        'Revise os campos: a senha precisa seguir as regras e o usuário de 3 ou mais letras ou números.',
      ),
    }
  } finally {
    busy.value = false
  }
}

async function setActive(attendant: Attendant, ativo: boolean) {
  busy.value = true
  try {
    await $fetch(`/api/admin/atendentes/${attendant.id}`, {
      method: 'PUT',
      body: { nome: attendant.nome, usuario: attendant.usuario, ativo },
    })
    await refresh()
  } catch {
    feedback.value = { tone: 'danger', text: 'Não foi possível alterar o acesso.' }
  } finally {
    busy.value = false
  }
}

async function remove() {
  if (!removing.value) return
  busy.value = true
  try {
    await $fetch(`/api/admin/atendentes/${removing.value.id}`, { method: 'DELETE' })
    removing.value = undefined
    await refresh()
  } catch {
    feedback.value = { tone: 'danger', text: 'Não foi possível excluir.' }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Operação"
      title="Atendentes"
      description="Quem pode entrar no painel para confirmar e acompanhar pedidos. O atendente não vê o plano nem cadastra outros atendentes."
    />

    <UiCard class="mb-5 flex flex-wrap items-center gap-4">
      <span
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)]"
        ><KeyRoundIcon :size="20"
      /></span>
      <div class="min-w-0 flex-1">
        <p class="text-sm text-[var(--color-muted)]">Código da empresa no login</p>
        <p
          class="font-[var(--font-display)] text-2xl font-extrabold tracking-[0.12em]"
          data-testid="codigo-empresa"
        >
          {{ access?.codigoEmpresa ?? '—' }}
        </p>
      </div>
      <p class="max-w-md text-sm text-[var(--color-muted)]">
        Na tela de entrada, o atendente escolhe <strong>Atendente</strong> e informa este código, o
        usuário e a senha que você cadastrar aqui.
      </p>
    </UiCard>

    <div class="grid items-start gap-5 xl:grid-cols-[1fr_24rem]">
      <div>
        <AdminListSkeleton v-if="status === 'pending'" />
        <ErrorState
          v-else-if="error"
          title="Não foi possível carregar os atendentes"
          @retry="refresh"
        />
        <EmptyState
          v-else-if="!attendants?.length"
          title="Nenhum atendente cadastrado"
          description="Cadastre o primeiro para ele confirmar pedidos pelo painel."
          ><UsersIcon class="mx-auto"
        /></EmptyState>
        <div v-else class="space-y-3">
          <UiCard
            v-for="attendant in attendants"
            :key="attendant.id"
            class="flex flex-wrap items-center gap-4"
            :data-testid="`atendente-${attendant.usuario}`"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <strong class="text-lg">{{ attendant.nome }}</strong>
                <UiBadge :tone="attendant.ativo ? 'success' : 'neutral'">{{
                  attendant.ativo ? 'Ativo' : 'Desativado'
                }}</UiBadge>
              </div>
              <p class="mt-1 text-sm text-[var(--color-muted)]">
                Usuário <strong>{{ attendant.usuario }}</strong>
              </p>
            </div>
            <div class="flex gap-2">
              <UiButton variant="outline" size="sm" :disabled="busy" @click="edit(attendant)">
                <PencilIcon :size="16" />Editar
              </UiButton>
              <UiButton
                :variant="attendant.ativo ? 'ghost' : 'secondary'"
                size="sm"
                :disabled="busy"
                @click="setActive(attendant, !attendant.ativo)"
              >
                {{ attendant.ativo ? 'Desativar' : 'Reativar' }}
              </UiButton>
              <UiButton
                variant="ghost"
                size="sm"
                :disabled="busy"
                :aria-label="`Excluir ${attendant.nome}`"
                @click="removing = attendant"
              >
                <Trash2Icon :size="16" />
              </UiButton>
            </div>
          </UiCard>
        </div>
      </div>

      <UiCard>
        <form class="space-y-3" @submit.prevent="save">
          <h2 class="font-[var(--font-display)] text-xl font-bold">
            {{ editingId ? 'Editar atendente' : 'Novo atendente' }}
          </h2>
          <label class="block text-sm font-bold"
            >Nome<UiInput v-model="form.nome" class="mt-1" autocomplete="off"
          /></label>
          <label class="block text-sm font-bold"
            >Usuário<UiInput
              v-model="form.usuario"
              class="mt-1"
              autocomplete="off"
              autocapitalize="none"
              placeholder="ex.: maria.caixa"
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
            Trocar a senha ou desativar encerra a sessão aberta do atendente.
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
            <UiButton
              type="submit"
              class="flex-1"
              :disabled="busy || !form.nome.trim() || !form.usuario.trim()"
            >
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
      :open="Boolean(removing)"
      title="Excluir atendente"
      :description="`${removing?.nome ?? 'Este atendente'} perde o acesso ao painel agora. Os pedidos que ele confirmou continuam na lista.`"
      @update:open="!$event && (removing = undefined)"
    >
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="removing = undefined">Manter</UiButton>
        <UiButton variant="danger" :disabled="busy" @click="remove">Excluir</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
