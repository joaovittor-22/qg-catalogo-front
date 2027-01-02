<script setup lang="ts">
import {
  BellIcon,
  BikeIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  MapPinnedIcon,
  MessageCircleIcon,
  PackageSearchIcon,
  ShoppingBasketIcon,
  StoreIcon,
} from '@lucide/vue'
import type { components } from '../../shared/api/generated/schema'
import PlanFeatures from '~/features/billing/components/PlanFeatures.vue'
import DemoVideo from '~/features/segments/components/DemoVideo.vue'
import OwnBrand from '~/features/segments/components/OwnBrand.vue'
import ListedStores from '~/features/segments/components/ListedStores.vue'
import SegmentCards from '~/features/segments/components/SegmentCards.vue'
import { formatCurrency } from '~/utils/currency'

type Plan = components['schemas']['PlanoPublicoResponse']
type Store = components['schemas']['LojaPublicaResponse']

definePageMeta({ layout: 'site' })
const { data: plans } = await useFetch<Plan[]>('/api/planos', { key: 'planos-publicos' })
// Sem elas a página aparece igual, só sem o exemplo.
const { data: publicStores } = await useFetch<Store[]>('/api/lojas-publicas', {
  key: 'lojas-publicas',
})
const example = computed(() => publicStores.value?.find((store) => store.tipo === 'PUBLICA'))
const MAX_LISTED_STORES = 24
const listedStores = computed(
  () =>
    publicStores.value?.filter((store) => store.tipo === 'PRIVADA').slice(0, MAX_LISTED_STORES) ??
    [],
)
const periodo = ref<'mensal' | 'anual'>('mensal')
const temAnual = computed(() =>
  plans.value?.some((p) => p.precos?.some((x) => x.periodo === 'anual')),
)

function preco(plan: Plan) {
  return plan.precos?.find((p) => p.periodo === periodo.value)?.valor
}

const passos = [
  {
    icone: StoreIcon,
    titulo: 'Crie a sua loja',
    texto:
      'Cadastro com CNPJ em poucos minutos. Importe produtos prontos do catálogo ou cadastre os seus.',
  },
  {
    icone: MessageCircleIcon,
    titulo: 'Compartilhe o cardápio',
    texto:
      'Mande o link no WhatsApp e nas redes. O cliente monta o pedido e envia direto para você.',
  },
  {
    icone: BikeIcon,
    titulo: 'Confira e entregue',
    texto:
      'Confira a separação, avise o que faltou e acompanhe o entregador até a porta do cliente.',
  },
]
const recursos = [
  {
    icone: ShoppingBasketIcon,
    titulo: 'Cardápio no celular',
    texto: 'Busca, categorias, promoções e sacola, sem baixar aplicativo.',
  },
  {
    icone: MessageCircleIcon,
    titulo: 'Pedido pelo WhatsApp',
    texto: 'O pedido chega pronto na conversa. Você confirma com um toque.',
  },
  {
    icone: ClipboardCheckIcon,
    titulo: 'Conferência sem surpresa',
    texto: 'Item em falta vira troca ou desconto, como o cliente escolheu.',
  },
  {
    icone: MapPinnedIcon,
    titulo: 'Entrega no mapa',
    texto: 'O cliente vê o entregador chegando; você vê quem está com cada pedido.',
  },
  {
    icone: BellIcon,
    titulo: 'Cliente avisado',
    texto: 'Confirmação, ajustes, saída e entrega avisados automaticamente.',
  },
  {
    icone: PackageSearchIcon,
    titulo: 'Catálogo pronto',
    texto: 'Produtos com foto e preço sugerido para importar e ajustar.',
  },
]
const freeOrders = computed(() => plans.value?.find((p) => p.gratuito)?.limitePedidosMes)
const paidPlan = computed(() =>
  plans.value?.find((p) => !p.gratuito && p.precos?.some((x) => x.periodo === 'mensal')),
)
const paidAnswer = computed(() => {
  const plan = paidPlan.value
  const monthly = plan?.precos?.find((x) => x.periodo === 'mensal')?.valor
  if (!plan || !monthly)
    return 'Quando a loja crescer, dá para mudar de plano e pagar por Pix ou cartão.'
  const first = plan.valorPrimeiroMes
    ? `, com o primeiro mês por ${formatCurrency(plan.valorPrimeiroMes)}`
    : ''
  const referral = plan.indicacaoDescontoPercentual
    ? ' Com o cupom de uma loja que já usa a plataforma, o primeiro mês é grátis.'
    : ''
  return `O plano ${plan.nome} custa ${formatCurrency(monthly)} por mês${first}.${referral}`
})
const perguntas = computed(() => [
  {
    pergunta: 'O que é um cardápio digital?',
    resposta:
      'É a página da sua loja na internet, com os produtos, as fotos e os preços. O cliente abre o link no celular, monta o pedido e envia para você, sem baixar aplicativo.',
  },
  {
    pergunta: 'Quanto custa?',
    resposta: `Toda loja começa no plano grátis${
      freeOrders.value ? `, com até ${freeOrders.value} pedidos por mês` : ''
    }, sem cartão de crédito. ${paidAnswer.value}`,
  },
  {
    pergunta: 'Para que tipo de loja serve?',
    resposta:
      'Mercadinhos, padarias, açougues, hortifrútis, lojas de bebidas, distribuidoras, pet shops, papelarias e outros comércios de bairro. Dá para vender por unidade, por peso ou no atacado.',
  },
  {
    pergunta: 'Posso usar o meu próprio domínio?',
    resposta:
      'Sim. A loja já nasce com um link com o seu nome. Se você quiser o endereço da sua marca, como sualoja.com.br, configuramos na contratação. O registro do domínio é feito no seu nome.',
  },
  {
    pergunta: 'Como o pedido chega para mim?',
    resposta:
      'O pedido chega pronto na conversa do WhatsApp, com os itens e o endereço, e também aparece no painel da loja para você conferir e separar.',
  },
  {
    pergunta: 'Preciso de CNPJ?',
    resposta:
      'Sim. O cadastro é feito com o CNPJ da loja e leva poucos minutos. Cada CNPJ pode ter uma loja.',
  },
  {
    pergunta: 'Preciso cadastrar todos os produtos?',
    resposta:
      'Não. O nosso catálogo já tem produtos de mercado com foto e preço sugerido: é só importar, ajustar o preço e completar com os seus.',
  },
])

const siteUrl = useSiteUrl()
usePageSeo(() => {
  const description =
    'Crie o cardápio digital do seu mercadinho, padaria ou loja de bairro: o cliente monta o pedido, envia pelo WhatsApp e acompanha a entrega. Comece grátis.'
  return {
    title: `Cardápio digital com pedidos pelo WhatsApp — ${BRAND}`,
    description,
    path: '/',
    data: [
      { '@type': 'Organization', name: BRAND, url: siteUrl, logo: `${siteUrl}/icone-512.png` },
      { '@type': 'WebSite', name: BRAND, url: siteUrl, inLanguage: 'pt-BR' },
      {
        '@type': 'SoftwareApplication',
        name: BRAND,
        url: siteUrl,
        description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        offers: (plans.value ?? []).flatMap((plan) =>
          plan.gratuito
            ? [{ '@type': 'Offer', name: `${plan.nome}`, price: 0, priceCurrency: 'BRL' }]
            : (plan.precos ?? []).map((price) => ({
                '@type': 'Offer',
                name: `${plan.nome} (${price.periodo})`,
                price: price.valor,
                priceCurrency: 'BRL',
              })),
        ),
      },
      {
        '@type': 'FAQPage',
        mainEntity: perguntas.value.map((item) => ({
          '@type': 'Question',
          name: item.pergunta,
          acceptedAnswer: { '@type': 'Answer', text: item.resposta },
        })),
      },
    ],
  }
})
</script>

<template>
  <div class="landing">
    <SiteHeader />

    <section class="py-12 text-center sm:py-20">
      <p class="eyebrow">Cardápio digital para o comércio do bairro</p>
      <h1
        class="mx-auto mt-3 max-w-3xl font-[var(--font-display)] text-4xl font-extrabold leading-[var(--leading-tight)] tracking-[-.02em] sm:text-6xl"
      >
        Venda pelo WhatsApp com um cardápio de verdade.
      </h1>
      <p class="mx-auto mt-5 max-w-xl text-lg text-[var(--color-muted)]">
        O cliente monta o pedido no celular, envia pelo WhatsApp e acompanha a entrega no mapa. Você
        confere, separa e entrega sem anotar nada no papel.
      </p>
      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <NuxtLink to="/cadastro"
          ><UiButton size="lg" class="w-full sm:w-auto" data-testid="cta-cadastro"
            >Criar minha loja grátis</UiButton
          ></NuxtLink
        >
        <a href="#planos"
          ><UiButton size="lg" variant="outline" class="w-full sm:w-auto">Ver planos</UiButton></a
        >
      </div>
      <p class="mt-3 text-sm text-[var(--color-muted)]">
        Sem cartão de crédito. Comece no plano grátis.
      </p>
      <p v-if="example" class="mt-2 text-sm" data-testid="loja-exemplo">
        Quer ver como fica?
        <NuxtLink
          :to="`/${example.slug}`"
          class="inline-flex min-h-11 items-center font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >Abra o {{ example.nome }}</NuxtLink
        >
      </p>
    </section>

    <section aria-labelledby="video" class="py-6">
      <h2 id="video" class="section-title text-center">Veja a loja funcionando</h2>
      <DemoVideo class="mt-6" />
    </section>

    <OwnBrand />

    <section id="tipos" aria-labelledby="tipos-titulo" class="scroll-mt-4 py-10">
      <h2 id="tipos-titulo" class="section-title">Feito para o seu tipo de loja</h2>
      <p class="mt-2 text-[var(--color-muted)]">
        Toque no seu para ver os casos de uso, com as telas do app.
      </p>
      <SegmentCards class="mt-6" />
    </section>

    <section
      v-if="listedStores.length"
      aria-labelledby="lojas-titulo"
      class="py-10"
      data-testid="lojas-que-vendem"
    >
      <h2 id="lojas-titulo" class="section-title">Lojas que já vendem por aqui</h2>
      <ListedStores :stores="listedStores" class="mt-6" />
    </section>

    <section aria-labelledby="como-funciona" class="py-6">
      <h2 id="como-funciona" class="section-title">Como funciona</h2>
      <ol class="mt-6 grid gap-4 sm:grid-cols-3">
        <li v-for="(passo, i) in passos" :key="passo.titulo">
          <UiCard class="h-full">
            <div class="flex items-center gap-3">
              <span class="step-number">{{ i + 1 }}</span>
              <component
                :is="passo.icone"
                :size="22"
                class="text-[var(--color-primary)]"
                aria-hidden="true"
              />
            </div>
            <h3 class="mt-4 font-[var(--font-display)] text-xl font-bold">{{ passo.titulo }}</h3>
            <p class="mt-2 text-sm text-[var(--color-muted)]">{{ passo.texto }}</p>
          </UiCard>
        </li>
      </ol>
    </section>

    <section aria-labelledby="recursos" class="py-10">
      <h2 id="recursos" class="section-title">Tudo o que a loja precisa para vender online</h2>
      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <UiCard v-for="r in recursos" :key="r.titulo" class="flex gap-3">
          <span class="feature-icon"
            ><component :is="r.icone" :size="20" aria-hidden="true"
          /></span>
          <div>
            <h3 class="font-bold">{{ r.titulo }}</h3>
            <p class="mt-1 text-sm text-[var(--color-muted)]">{{ r.texto }}</p>
          </div>
        </UiCard>
      </div>
    </section>

    <section id="planos" aria-labelledby="planos-titulo" class="py-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="planos-titulo" class="section-title">Planos</h2>
          <p class="mt-2 text-[var(--color-muted)]">
            Comece grátis e mude de plano quando a loja crescer.
          </p>
        </div>
        <div
          v-if="temAnual"
          class="flex gap-1 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-1"
          role="group"
          aria-label="Período"
        >
          <UiButton
            :variant="periodo === 'mensal' ? 'secondary' : 'ghost'"
            size="sm"
            data-testid="landing-mensal"
            @click="periodo = 'mensal'"
            >Mensal</UiButton
          >
          <UiButton
            :variant="periodo === 'anual' ? 'secondary' : 'ghost'"
            size="sm"
            data-testid="landing-anual"
            @click="periodo = 'anual'"
            >Anual</UiButton
          >
        </div>
      </div>
      <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="landing-planos">
        <UiCard v-for="plan in plans" :key="plan.id" class="flex flex-col gap-4">
          <div>
            <h3 class="font-[var(--font-display)] text-2xl font-bold">{{ plan.nome }}</h3>
            <p v-if="plan.descricao" class="mt-1 text-sm text-[var(--color-muted)]">
              {{ plan.descricao }}
            </p>
          </div>
          <p v-if="plan.gratuito" class="text-3xl font-extrabold">Grátis</p>
          <p
            v-else-if="preco(plan) !== undefined"
            class="text-3xl font-extrabold whitespace-nowrap"
          >
            {{ formatCurrency(preco(plan) ?? 0) }}
            <span class="text-base font-semibold text-[var(--color-muted)]"
              >/{{ periodo === 'mensal' ? 'mês' : 'ano' }}</span
            >
          </p>
          <p v-else class="text-sm font-semibold text-[var(--color-muted)]">
            Disponível só no plano {{ periodo === 'mensal' ? 'anual' : 'mensal' }}
          </p>
          <div
            v-if="
              periodo === 'mensal' && (plan.valorPrimeiroMes || plan.indicacaoDescontoPercentual)
            "
            class="space-y-1 text-sm"
            data-testid="landing-promocao"
          >
            <p v-if="plan.valorPrimeiroMes" class="font-semibold text-[var(--color-primary)]">
              Primeiro mês por {{ formatCurrency(plan.valorPrimeiroMes) }}
            </p>
            <p v-if="plan.indicacaoDescontoPercentual" class="text-[var(--color-muted)]">
              Com cupom de indicação, o primeiro mês é grátis e quem indicou ganha
              {{ plan.indicacaoDescontoPercentual }}% de desconto em uma mensalidade.
            </p>
          </div>
          <PlanFeatures :plan="plan" />
          <NuxtLink to="/cadastro" class="mt-auto"
            ><UiButton class="w-full" :variant="plan.gratuito ? 'primary' : 'outline'">{{
              plan.gratuito ? 'Começar grátis' : 'Criar loja e contratar'
            }}</UiButton></NuxtLink
          >
        </UiCard>
      </div>
    </section>

    <section aria-labelledby="perguntas" class="py-10">
      <h2 id="perguntas" class="section-title">Perguntas frequentes</h2>
      <div class="mt-6 grid gap-3" data-testid="perguntas">
        <details v-for="item in perguntas" :key="item.pergunta" class="question">
          <summary>
            <h3>{{ item.pergunta }}</h3>
            <ChevronDownIcon :size="18" aria-hidden="true" />
          </summary>
          <p>{{ item.resposta }}</p>
        </details>
      </div>
    </section>

    <SignupCallout
      title="Seu cardápio no ar hoje"
      text="Cadastre a loja, importe os produtos e mande o link para os clientes."
    />
    <SiteFooter />
  </div>
</template>

<style scoped>
.section-title {
  font-size: 1.9rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.step-number {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border-radius: 999px;
  background: var(--color-primary);
  color: white;
  font-weight: 800;
}
.feature-icon {
  display: grid;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: 999px;
  background: var(--color-secondary);
  color: var(--color-primary);
}
.question {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}
.question summary {
  display: flex;
  min-height: 3rem;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  list-style: none;
}
.question summary::-webkit-details-marker {
  display: none;
}
.question h3 {
  font-weight: 700;
}
.question summary svg {
  flex: none;
  color: var(--color-primary);
  transition: transform 0.2s;
}
.question[open] summary svg {
  transform: rotate(180deg);
}
.question p {
  max-width: 48rem;
  padding: 0 var(--space-4) var(--space-4);
  color: var(--color-muted);
}
</style>
