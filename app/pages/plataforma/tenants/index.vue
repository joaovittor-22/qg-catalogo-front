<script setup lang="ts">
import { Building2Icon, PlusIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
type Tenant = components['schemas']['TenantResponse']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const { data: tenants, status, error, refresh } = await useFetch<Tenant[]>('/api/platform/tenants')

const isActive = (tenant: Tenant) => tenant.status?.toUpperCase() === 'ATIVO'
const changing = ref<Tenant>()
const busy = ref(false)
const message = ref<{ tone: 'success' | 'danger'; text: string }>()

/** Desativar tira o cardápio do ar; o painel e os logins da loja continuam. */
async function confirmChange() {
  const tenant = changing.value
  if (!tenant?.id || busy.value) return
  busy.value = true
  const ativo = !isActive(tenant)
  try {
    await $fetch(`/api/platform/tenants/${tenant.id}/status`, { method: 'PATCH', body: { ativo } })
    message.value = {
      tone: 'success',
      text: ativo
        ? `${tenant.nome} reativada: o cardápio voltou ao ar.`
        : `${tenant.nome} desativada: o cardápio saiu do ar.`,
    }
    changing.value = undefined
    await refresh()
  } catch {
    message.value = { tone: 'danger', text: 'Não foi possível alterar a loja. Tente de novo.' }
  } finally {
    busy.value = false
  }
}

const isPublic = (tenant: Tenant) => tenant.tipo === 'PUBLICA'
const changingType = ref<Tenant>()

/** Pública só ajuda no pedido a terceiros; privada vende e recebe no próprio WhatsApp. */
async function confirmTypeChange() {
  const tenant = changingType.value
  if (!tenant?.id || busy.value) return
  busy.value = true
  const tipo = isPublic(tenant) ? 'PRIVADA' : 'PUBLICA'
  try {
    await $fetch(`/api/platform/tenants/${tenant.id}/tipo`, { method: 'PATCH', body: { tipo } })
    message.value = {
      tone: 'success',
      text:
        tipo === 'PUBLICA'
          ? `${tenant.nome} agora é pública: não vende e avisa que os preços são de referência.`
          : `${tenant.nome} agora é privada: os pedidos vão para o WhatsApp cadastrado por ela.`,
    }
    changingType.value = undefined
    await refresh()
  } catch {
    message.value = { tone: 'danger', text: 'Não foi possível alterar a loja. Tente de novo.' }
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Administração da plataforma"
      title="Lojas"
      description="Tenants cadastrados e seus estados atuais. Desativar tira o cardápio do ar; o painel e os logins da loja continuam."
      ><template #actions
        ><NuxtLink to="/plataforma/tenants/novo"
          ><UiButton><PlusIcon :size="17" />Nova loja</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <p
      v-if="message"
      :role="message.tone === 'danger' ? 'alert' : 'status'"
      class="mb-4 text-sm font-bold"
      :class="
        message.tone === 'danger' ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'
      "
    >
      {{ message.text }}
    </p>
    <AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar as lojas"
      @retry="refresh"
    /><EmptyState v-else-if="!tenants?.length" title="Nenhuma loja cadastrada"
      ><Building2Icon class="mx-auto"
    /></EmptyState>
    <div v-else class="grid gap-3 lg:grid-cols-2">
      <UiCard
        v-for="tenant in tenants"
        :key="tenant.id"
        class="flex flex-wrap items-center gap-4"
        :data-testid="`loja-${tenant.slug}`"
        ><span
          class="grid size-12 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
          ><Building2Icon
        /></span>
        <div class="min-w-0 flex-1">
          <strong>{{ tenant.nome }}</strong>
          <p class="truncate text-sm text-[var(--color-muted)]">/{{ tenant.slug }}</p>
        </div>
        <UiBadge :tone="isPublic(tenant) ? 'warning' : 'neutral'">{{
          isPublic(tenant) ? 'Pública' : 'Privada'
        }}</UiBadge>
        <UiBadge :tone="isActive(tenant) ? 'success' : 'neutral'">{{
          isActive(tenant) ? 'Ativa' : 'Inativa'
        }}</UiBadge>
        <div class="flex basis-full flex-wrap justify-end gap-2">
          <UiButton variant="outline" size="sm" :disabled="busy" @click="changingType = tenant">{{
            isPublic(tenant) ? 'Tornar privada' : 'Tornar pública'
          }}</UiButton>
          <UiButton
            :variant="isActive(tenant) ? 'outline' : 'secondary'"
            size="sm"
            :disabled="busy"
            @click="changing = tenant"
            >{{ isActive(tenant) ? 'Desativar' : 'Ativar' }}</UiButton
          >
        </div></UiCard
      >
    </div>

    <UiDialog
      :open="Boolean(changing)"
      :title="changing && isActive(changing) ? 'Desativar loja' : 'Reativar loja'"
      :description="
        changing && isActive(changing)
          ? `O cardápio de ${changing.nome} sai do ar para os clientes. O lojista, os atendentes e os entregadores continuam entrando no painel e no app.`
          : `O cardápio de ${changing?.nome ?? 'a loja'} volta ao ar para os clientes.`
      "
      @update:open="!$event && (changing = undefined)"
    >
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="changing = undefined">Cancelar</UiButton>
        <UiButton
          :variant="changing && isActive(changing) ? 'danger' : 'primary'"
          :disabled="busy"
          data-testid="confirmar-status-loja"
          @click="confirmChange"
          >{{ changing && isActive(changing) ? 'Desativar loja' : 'Reativar loja' }}</UiButton
        >
      </div>
    </UiDialog>

    <UiDialog
      :open="Boolean(changingType)"
      :title="changingType && isPublic(changingType) ? 'Tornar privada' : 'Tornar pública'"
      :description="
        changingType && isPublic(changingType)
          ? `${changingType.nome} passa a vender: os pedidos vão só para o WhatsApp cadastrado pela loja, e os avisos de preço de referência somem.`
          : `${changingType?.nome ?? 'A loja'} deixa de vender: só ajuda o cliente a montar o pedido, que vai para o WhatsApp que ele informar. O cardápio avisa que os preços são de referência, e eles não vão no pedido.`
      "
      @update:open="!$event && (changingType = undefined)"
    >
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="changingType = undefined">Cancelar</UiButton>
        <UiButton :disabled="busy" data-testid="confirmar-tipo-loja" @click="confirmTypeChange">{{
          changingType && isPublic(changingType) ? 'Tornar privada' : 'Tornar pública'
        }}</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
