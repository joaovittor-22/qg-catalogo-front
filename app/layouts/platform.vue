<script setup lang="ts">
import {
  Building2Icon,
  ChartColumnIcon,
  CreditCardIcon,
  FolderTreeIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  ScaleIcon,
  ServerIcon,
} from '@lucide/vue'
import { useAuth } from '~/features/auth/composables/useAuth'
const route = useRoute()
const { logout } = useAuth()
const items = [
  { label: 'Visão geral', to: '/plataforma', icon: LayoutDashboardIcon, exact: true },
  { label: 'Análises', to: '/plataforma/analises', icon: ChartColumnIcon },
  { label: 'Servidor', to: '/plataforma/servidor', icon: ServerIcon },
  { label: 'Lojas', to: '/plataforma/tenants', icon: Building2Icon },
  { label: 'Planos', to: '/plataforma/planos', icon: CreditCardIcon },
  { label: 'Produtos globais', to: '/plataforma/catalogo/produtos', icon: PackageIcon },
  { label: 'Categorias globais', to: '/plataforma/catalogo/categorias', icon: FolderTreeIcon },
  { label: 'Termos', to: '/plataforma/documentos-legais', icon: ScaleIcon },
]
function active(item: (typeof items)[number]) {
  return item.exact ? route.path === item.to : route.path.startsWith(item.to)
}
</script>
<template>
  <div class="platform-shell">
    <aside class="platform-nav">
      <div>
        <AppLogo />
        <p class="mt-1 text-xs text-white/60">Administração da plataforma</p>
      </div>
      <nav aria-label="Administração da plataforma">
        <NuxtLink
          v-for="item in items"
          :key="item.to"
          :to="item.to"
          :data-active="active(item) || undefined"
          :aria-current="active(item) ? 'page' : undefined"
          ><component :is="item.icon" :size="18" />{{ item.label }}</NuxtLink
        >
      </nav>
      <UiButton
        variant="ghost"
        class="mt-auto justify-start text-white hover:bg-white/10"
        @click="logout"
        ><LogOutIcon :size="17" />Sair</UiButton
      >
    </aside>
    <main><slot /></main>
    <nav class="platform-mobile" aria-label="Administração da plataforma">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        :data-active="active(item) || undefined"
        ><component :is="item.icon" :size="19" /><span>{{ item.label }}</span></NuxtLink
      >
    </nav>
  </div>
</template>
<style scoped>
.platform-shell {
  min-height: 100dvh;
  background: var(--color-background);
}
.platform-nav {
  display: none;
}
.platform-shell > main {
  width: 100%;
  max-width: var(--admin-width);
  margin: auto;
  padding: 1.5rem var(--gutter-mobile) 6rem;
}
.platform-mobile {
  position: fixed;
  z-index: var(--z-sticky);
  right: 0.75rem;
  bottom: calc(0.75rem + var(--safe-bottom));
  left: 0.75rem;
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
  border: 1px solid var(--color-border);
  border-radius: 1.1rem;
  background: rgb(255 253 246/0.94);
  box-shadow: var(--shadow-lg);
}
.platform-mobile a {
  display: flex;
  /* Largura que deixa um item pela metade: mostra que a barra rola de lado. */
  flex: 1 0 5.1rem;
  min-height: 4rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  color: var(--color-muted);
  font-size: 0.62rem;
  font-weight: 700;
}
.platform-mobile a[data-active] {
  color: var(--color-primary);
  background: var(--color-secondary);
}
@media (min-width: 860px) {
  .platform-shell {
    display: grid;
    grid-template-columns: 16rem 1fr;
  }
  .platform-nav {
    position: sticky;
    top: 0;
    display: flex;
    height: 100dvh;
    flex-direction: column;
    gap: 2rem;
    padding: 1.5rem 1rem;
    color: white;
    background: linear-gradient(165deg, #11291d, #0b3d29);
  }
  .platform-nav nav {
    display: grid;
    gap: 0.3rem;
  }
  .platform-nav nav a {
    display: flex;
    min-height: 2.9rem;
    align-items: center;
    gap: 0.7rem;
    border-radius: 0.7rem;
    padding: 0 0.8rem;
    color: rgb(255 255 255/0.72);
    font-size: 0.85rem;
    font-weight: 700;
  }
  .platform-nav nav a[data-active] {
    color: white;
    background: rgb(255 255 255/0.12);
  }
  .platform-shell > main {
    margin: 0;
    padding: 2.5rem;
  }
  .platform-mobile {
    display: none;
  }
}
</style>
