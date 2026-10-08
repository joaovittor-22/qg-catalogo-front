<script setup lang="ts">
import { Building2Icon, PlusIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
type Tenant = components['schemas']['TenantResponse']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const { data: tenants, status, error, refresh } = await useFetch<Tenant[]>('/api/platform/tenants')
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Administração da plataforma"
      title="Lojas"
      description="Tenants cadastrados e seus estados atuais."
      ><template #actions
        ><NuxtLink to="/plataforma/tenants/novo"
          ><UiButton><PlusIcon :size="17" />Nova loja</UiButton></NuxtLink
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar as lojas"
      @retry="refresh"
    /><EmptyState v-else-if="!tenants?.length" title="Nenhuma loja cadastrada"
      ><Building2Icon class="mx-auto"
    /></EmptyState>
    <div v-else class="grid gap-3 lg:grid-cols-2">
      <UiCard v-for="tenant in tenants" :key="tenant.id" class="flex items-center gap-4"
        ><span
          class="grid size-12 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
          ><Building2Icon
        /></span>
        <div class="min-w-0 flex-1">
          <strong>{{ tenant.nome }}</strong>
          <p class="truncate text-sm text-[var(--color-muted)]">/{{ tenant.slug }}</p>
        </div>
        <UiBadge :tone="tenant.status === 'ATIVO' ? 'success' : 'neutral'">{{
          tenant.status ?? 'Sem status'
        }}</UiBadge></UiCard
      >
    </div>
  </div>
</template>
