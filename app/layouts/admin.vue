<script setup lang="ts">
import {
  BadgePercentIcon,
  BikeIcon,
  Building2Icon,
  CalendarDaysIcon,
  ClipboardListIcon,
  CreditCardIcon,
  ImagesIcon,
  LayoutGridIcon,
  LayoutListIcon,
  HandshakeIcon,
  LogOutIcon,
  PackageIcon,
  ShoppingBasketIcon,
  StarIcon,
  TruckIcon,
  UsersIcon,
} from '@lucide/vue'
import { useAuth } from '~/features/auth/composables/useAuth'

const { logout, user } = useAuth()
const route = useRoute()
const isAttendant = computed(() => user.value?.papel === 'ATENDENTE')
const allItems = [
  { label: 'Pedidos', icon: ClipboardListIcon, to: '/admin/pedidos' },
  { label: 'Produtos', icon: PackageIcon, to: '/admin/produtos' },
  { label: 'Categorias', icon: LayoutGridIcon, to: '/admin/categorias' },
  { label: 'Sazonais', icon: CalendarDaysIcon, to: '/admin/sazonais', secondary: true },
  { label: 'Página inicial', icon: LayoutListIcon, to: '/admin/secoes', secondary: true },
  { label: 'Banners', icon: ImagesIcon, to: '/admin/banners', secondary: true },
  { label: 'Cupons', icon: BadgePercentIcon, to: '/admin/cupons', secondary: true, seller: true },
  { label: 'Avaliações', icon: StarIcon, to: '/admin/avaliacoes', secondary: true, seller: true },
  { label: 'Entrega', icon: TruckIcon, to: '/admin/entrega', secondary: true },
  { label: 'Entregadores', icon: BikeIcon, to: '/admin/entregadores', secondary: true },
  {
    label: 'Fornecedores',
    icon: HandshakeIcon,
    to: '/admin/fornecedores',
    secondary: true,
    owner: true,
    seller: true,
  },
  {
    label: 'Compras',
    icon: ShoppingBasketIcon,
    to: '/admin/compras',
    secondary: true,
    owner: true,
    seller: true,
  },
  { label: 'Empresa', icon: Building2Icon, to: '/admin/empresa' },
  { label: 'Atendentes', icon: UsersIcon, to: '/admin/atendentes', secondary: true, owner: true },
  { label: 'Pagamentos', icon: CreditCardIcon, to: '/admin/pagamentos', owner: true },
]
// O atendente vê o painel todo, menos o plano, o cadastro de atendentes e o que é de compra. Loja
// pública não vende: não tem cupom, avaliação nem fornecedor.
const items = computed(() =>
  allItems.filter(
    (item) =>
      !('owner' in item && item.owner && isAttendant.value) &&
      !('seller' in item && item.seller && user.value?.tipoLoja === 'PUBLICA'),
  ),
)
const primaryItems = computed(() => items.value.filter((item) => !item.secondary))
/** Casa a rota exata ou uma filha dela; "/admin/entrega" não acende em "/admin/entregadores". */
const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)
</script>

<template>
  <div class="admin-shell min-h-dvh">
    <aside class="admin-sidebar">
      <AppLogo />
      <p class="mt-1 text-xs text-white/55">
        {{ isAttendant ? 'Painel do atendente' : 'Painel da loja' }}
      </p>
      <nav class="admin-nav space-y-1" aria-label="Painel administrativo">
        <NuxtLink
          v-for="item in items"
          :key="item.label"
          :to="item.to"
          class="admin-link"
          :data-active="isActive(item.to) || undefined"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          <component :is="item.icon" :size="17" />{{ item.label }}
        </NuxtLink>
      </nav>
      <UiButton
        variant="ghost"
        class="mt-auto w-full flex-none justify-start text-white hover:bg-white/10"
        @click="logout"
      >
        <LogOutIcon :size="17" />Sair
      </UiButton>
    </aside>
    <main class="admin-main">
      <p
        v-if="user?.lojaAtiva === false"
        role="status"
        class="mb-5 rounded-xl border border-[var(--color-warning)] bg-[color-mix(in_srgb,var(--color-warning),white_88%)] p-3 text-sm"
        data-testid="aviso-loja-desativada"
      >
        <strong>Loja desativada pela plataforma.</strong> O cardápio está fora do ar para os
        clientes; o painel continua funcionando. Fale com o suporte do Mesa para reativar.
      </p>
      <slot />
    </main>
    <nav class="admin-bottom" aria-label="Navegação administrativa">
      <NuxtLink
        v-for="item in primaryItems"
        :key="item.label"
        :to="item.to"
        :data-active="isActive(item.to) || undefined"
        :aria-current="isActive(item.to) ? 'page' : undefined"
        ><component :is="item.icon" :size="19" /><span>{{ item.label }}</span></NuxtLink
      >
    </nav>
  </div>
</template>

<style scoped>
.admin-shell {
  background: var(--color-background);
}
.admin-sidebar {
  display: none;
}
.admin-main {
  width: 100%;
  max-width: var(--admin-width);
  margin: auto;
  padding: 1.5rem var(--gutter-mobile) 6rem;
}
.admin-bottom {
  position: fixed;
  z-index: var(--z-sticky);
  right: 0.75rem;
  bottom: calc(0.75rem + var(--safe-bottom));
  left: 0.75rem;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 1.1rem;
  background: rgb(255 253 246 / 0.94);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(16px);
}
.admin-bottom a {
  display: flex;
  min-height: 4rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  color: var(--color-muted);
  font-size: 0.65rem;
  font-weight: 700;
}
.admin-bottom a[data-active] {
  color: var(--color-primary);
  background: var(--color-secondary);
}
@media (min-width: 860px) {
  .admin-shell {
    display: grid;
    grid-template-columns: 15.5rem 1fr;
  }
  .admin-sidebar {
    position: sticky;
    top: 0;
    display: flex;
    height: 100dvh;
    flex-direction: column;
    padding: 1.5rem 1rem;
    color: white;
    background: linear-gradient(165deg, #11291d, #0b3d29);
    box-shadow: var(--shadow-md);
  }
  /* Em tela baixa a lista rola, e o Sair continua à vista. */
  .admin-nav {
    min-height: 0;
    margin: 1.75rem -0.25rem 0.5rem;
    padding: 0.25rem;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgb(255 255 255 / 0.3) transparent;
  }
  .admin-sidebar :deep(.app-logo) {
    color: white;
  }
  .admin-link {
    display: flex;
    min-height: 2.9rem;
    align-items: center;
    gap: 0.7rem;
    border-radius: 0.7rem;
    padding-inline: 0.8rem;
    color: rgb(255 255 255 / 0.72);
    font-size: 0.85rem;
    font-weight: 700;
  }
  .admin-link:hover,
  .admin-link[data-active] {
    color: white;
    background: rgb(255 255 255 / 0.11);
  }
  .admin-main {
    margin: 0;
    padding: 2.5rem;
  }
  .admin-bottom {
    display: none;
  }
}
</style>
