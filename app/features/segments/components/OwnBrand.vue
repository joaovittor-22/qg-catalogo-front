<script setup lang="ts">
import { GlobeIcon, ImageIcon, LayoutGridIcon, LockIcon, Share2Icon, StoreIcon } from '@lucide/vue'

/** `yours`: na página de um tipo de loja, "a sua padaria". */
withDefaults(defineProps<{ yours?: string }>(), { yours: 'a sua loja' })

const benefits = [
  {
    icon: StoreIcon,
    title: 'Seu nome e seu logo em destaque',
    text: 'São a primeira coisa que o cliente vê. Ele reconhece a loja do bairro e volta pelo nome.',
  },
  {
    icon: ImageIcon,
    title: 'Banners com as suas cores',
    text: 'A promoção da semana aparece no topo da loja, com a arte e a frase que você escolher.',
  },
  {
    icon: LayoutGridIcon,
    title: 'Vitrine na sua ordem',
    text: 'As seções aparecem com o nome e na ordem que você escolher, como os corredores da loja.',
  },
  {
    icon: Share2Icon,
    title: 'Link que mostra a sua marca',
    text: 'No WhatsApp e nas redes, o link aparece com o nome e o logo da loja.',
  },
  {
    icon: GlobeIcon,
    title: 'Domínio próprio',
    text: 'A loja pode abrir no seu endereço, como padariatrigoelenha.com.br. Se você quiser, configuramos na contratação.',
  },
]
</script>

<template>
  <section aria-labelledby="marca" class="py-10" data-testid="marca-propria">
    <h2 id="marca" class="font-[var(--font-display)] text-3xl font-extrabold tracking-[-.02em]">
      A loja é sua, com a sua cara
    </h2>
    <p class="mt-3 max-w-2xl text-lg text-[var(--color-muted)]">
      Nos aplicativos de entrega, {{ yours }} divide a tela com os concorrentes. Aqui, o cliente vê
      só a sua marca.
    </p>
    <div class="mt-8 grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
      <ul class="space-y-5">
        <li v-for="item in benefits" :key="item.title" class="flex gap-3">
          <span class="benefit-icon"
            ><component :is="item.icon" :size="20" aria-hidden="true"
          /></span>
          <div>
            <h3 class="font-bold">{{ item.title }}</h3>
            <p class="mt-1 text-[var(--color-muted)]">{{ item.text }}</p>
          </div>
        </li>
      </ul>
      <figure>
        <div class="browser">
          <div class="browser-bar" aria-hidden="true">
            <i /><i /><i />
            <span><LockIcon :size="14" />padariatrigoelenha.com.br</span>
          </div>
          <img
            src="/para/padaria-computador.webp"
            alt="Loja aberta em padariatrigoelenha.com.br, com o logo, o nome e o banner da Padaria Trigo & Lenha"
            width="1180"
            height="700"
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption class="mt-3 text-center text-sm text-[var(--color-muted)]">
          Loja de demonstração. O endereço é um exemplo.
        </figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.benefit-icon {
  display: grid;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: 999px;
  background: var(--color-secondary);
  color: var(--color-primary);
}
.browser {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 24px 60px rgb(23 38 29 / 0.16);
}
.browser-bar {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.9rem;
  background: #e4decf;
}
.browser-bar i {
  flex: none;
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 999px;
  background: #c5bda9;
}
.browser-bar span {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 0.4rem;
  margin-left: 0.5rem;
  padding: 0.3rem 0.8rem;
  overflow: hidden;
  border-radius: 999px;
  background: white;
  font-size: var(--text-sm);
  font-weight: 700;
  white-space: nowrap;
}
.browser-bar svg {
  flex: none;
  color: var(--color-primary);
}
.browser img {
  display: block;
  width: 100%;
  height: auto;
}
</style>
