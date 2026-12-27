<script setup lang="ts">
import {
  ArrowUpRightIcon,
  BadgePercentIcon,
  CalendarDaysIcon,
  ClipboardListIcon,
  HandshakeIcon,
  ImagesIcon,
  LayoutListIcon,
  PackageIcon,
  ShoppingBasketIcon,
  StarIcon,
  StoreIcon,
} from '@lucide/vue'

import { useAuth } from '~/features/auth/composables/useAuth'
import SalesResult from '~/features/purchasing/components/SalesResult.vue'

definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: 'Painel da loja — Mesa' })
const { user } = useAuth()
const allModules = [
  {
    title: 'Pedidos',
    copy: 'Acompanhe novos pedidos e a separação dos itens.',
    icon: ClipboardListIcon,
    to: '/admin/pedidos',
  },
  {
    title: 'Produtos',
    copy: 'Organize preços, disponibilidade e adicionais.',
    icon: PackageIcon,
    to: '/admin/produtos',
  },
  {
    title: 'Minha loja',
    copy: 'Atualize identidade, contato e funcionamento.',
    icon: StoreIcon,
    to: '/admin/empresa',
  },
  {
    title: 'Página inicial',
    copy: 'Escolha as seções do cardápio, a ordem e os ícones.',
    icon: LayoutListIcon,
    to: '/admin/secoes',
  },
  {
    title: 'Produtos sazonais',
    copy: 'Defina quando panetones, chester e ovos de Páscoa aparecem.',
    icon: CalendarDaysIcon,
    to: '/admin/sazonais',
  },
  {
    title: 'Banners',
    copy: 'Publique imagens de divulgação e capas de seção.',
    icon: ImagesIcon,
    to: '/admin/banners',
  },
  {
    title: 'Cupons',
    copy: 'Dê desconto a partir de um valor de pedido.',
    icon: BadgePercentIcon,
    to: '/admin/cupons',
    seller: true,
  },
  {
    title: 'Avaliações',
    copy: 'Veja a nota e os comentários de quem comprou.',
    icon: StarIcon,
    to: '/admin/avaliacoes',
    seller: true,
  },
  {
    title: 'Fornecedores',
    copy: 'Cadastre de quem você compra e vincule os produtos.',
    icon: HandshakeIcon,
    to: '/admin/fornecedores',
    seller: true,
    owner: true,
  },
  {
    title: 'Compras',
    copy: 'Peça aos fornecedores e guarde notas e comprovantes.',
    icon: ShoppingBasketIcon,
    to: '/admin/compras',
    seller: true,
    owner: true,
  },
]
// Loja pública não vende: não tem cupom, avaliação nem compra. Custo e lucro são só do admin.
const sells = computed(() => user.value?.tipoLoja !== 'PUBLICA')
const owner = computed(() => user.value?.papel !== 'ATENDENTE')
const modules = computed(() =>
  allModules.filter((item) => (!item.seller || sells.value) && (!item.owner || owner.value)),
)
</script>

<template>
  <div>
    <p class="eyebrow">Painel da loja</p>
    <h1
      class="mt-2 max-w-xl font-[var(--font-display)] text-4xl font-extrabold tracking-[-.035em] sm:text-5xl"
    >
      Seu mercadinho, organizado.
    </h1>
    <p class="mt-3 max-w-xl text-[var(--color-muted)]">
      Gerencie a operação com clareza, sem planilhas espalhadas e sem complicação.
    </p>
    <SalesResult v-if="sells && owner" class="mt-8" />
    <div class="mt-8 grid gap-4 md:grid-cols-3">
      <div
        v-for="(item, index) in modules"
        :key="item.title"
        class="module"
        :style="{ animationDelay: `${index * 80}ms` }"
      >
        <NuxtLink :to="item.to" class="block h-full">
          <UiCard class="group h-full transition-transform hover:-translate-y-1">
            <div
              class="grid size-11 place-items-center rounded-[var(--radius-md)] bg-[var(--color-secondary)] text-[var(--color-primary)]"
            >
              <component :is="item.icon" :size="21" />
            </div>
            <h2
              class="mt-5 flex items-center justify-between font-[var(--font-display)] text-xl font-bold"
            >
              {{ item.title
              }}<ArrowUpRightIcon
                :size="18"
                class="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </h2>
            <p class="mt-2 text-sm text-[var(--color-muted)]">{{ item.copy }}</p>
          </UiCard>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .module {
    animation: module-in 0.35s ease-out backwards;
  }
}
@keyframes module-in {
  from {
    opacity: 0;
    transform: translateY(1rem);
  }
}
</style>
