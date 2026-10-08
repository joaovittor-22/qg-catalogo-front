<script setup lang="ts">
import { ArrowUpRightIcon, ClipboardListIcon, PackageIcon, StoreIcon } from '@lucide/vue'
import { Motion } from 'motion-v'

definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: 'Painel da loja — Mesa' })
const modules = [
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
]
const reducedMotion = usePreferredReducedMotion()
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
    <div class="mt-8 grid gap-4 md:grid-cols-3">
      <Motion
        v-for="(item, index) in modules"
        :key="item.title"
        :initial="reducedMotion === 'reduce' ? false : { opacity: 0, y: 16 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="reducedMotion === 'reduce' ? { duration: 0 } : { delay: index * 0.08 }"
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
      </Motion>
    </div>
  </div>
</template>
