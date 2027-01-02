<script setup lang="ts">
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Clock3Icon,
  CreditCardIcon,
  EllipsisVerticalIcon,
  HeartIcon,
  ListIcon,
  Share2Icon,
  StarIcon,
  StoreIcon,
} from '@lucide/vue'
import type { PaymentMethod, StoreProfile as Store } from '../../storefront/types'
import { useFavorites } from '../../favorites/composables/useFavorites'
import { useStoreRatings } from '../../ratings/composables/useStoreRatings'
import StoreRatings from '../../ratings/components/StoreRatings.vue'
import StoreHours from './StoreHours.vue'
import StorePayments from './StorePayments.vue'
import StoreProfile from './StoreProfile.vue'

type View = 'menu' | 'perfil' | 'pagamentos' | 'avaliacoes' | 'horarios'

const props = defineProps<{
  slug: string
  store: Store
  open: boolean
  payments: PaymentMethod[]
  /** Loja pública não vende: sem formas de pagamento, avaliações nem horários. */
  publicStore?: boolean
  /** A loja que vende pode desligar as avaliações. */
  receivesRatings?: boolean
}>()

const visible = ref(false)
const view = ref<View>('menu')
/** Aberto direto numa opção (pela nota do cabeçalho), não há menu para onde voltar. */
const direct = ref(false)
const notice = ref('')
const heading = useTemplateRef<HTMLElement>('heading')
const { stores: favorites, toggle } = useFavorites()
const {
  ratings,
  loading: loadingRatings,
  failed: ratingsFailed,
  open: loadRatings,
  more: moreRatings,
} = useStoreRatings(() => props.slug)

const name = computed(() => props.store.nomeFantasia ?? 'Loja')
const slugKey = computed(() => props.slug.toLowerCase())
const favorite = computed(() => favorites.value.some((item) => item.slug === slugKey.value))
const options = computed(() =>
  [
    { id: 'perfil' as const, label: 'Perfil da loja', icon: StoreIcon, shown: true },
    {
      id: 'pagamentos' as const,
      label: 'Formas de pagamento',
      icon: CreditCardIcon,
      shown: !props.publicStore,
    },
    {
      id: 'avaliacoes' as const,
      label: 'Avaliações',
      icon: StarIcon,
      shown: props.receivesRatings,
    },
    { id: 'horarios' as const, label: 'Horários', icon: Clock3Icon, shown: !props.publicStore },
  ].filter((option) => option.shown),
)
const title = computed(
  () => options.value.find((option) => option.id === view.value)?.label ?? name.value,
)

function openMenu() {
  notice.value = ''
  direct.value = false
  view.value = 'menu'
  visible.value = true
}
async function show(next: View) {
  notice.value = ''
  view.value = next
  if (next === 'avaliacoes') void loadRatings()
  await nextTick()
  // O botão tocado saiu da tela: o foco vai para o título do que abriu.
  heading.value?.focus()
}
function openRatings() {
  direct.value = true
  visible.value = true
  void show('avaliacoes')
}

const storeUrl = useStoreUrl(() => props.slug)
async function share() {
  const url = storeUrl.value
  notice.value = ''
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: name.value, url })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return // a pessoa desistiu
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    notice.value = 'Link da loja copiado.'
  } catch {
    notice.value = `Não deu para copiar. O link é ${url}`
  }
}
function toggleFavorite() {
  const saved = toggle({ slug: slugKey.value, name: name.value, logoUrl: props.store.logoUrl })
  notice.value = !saved
    ? 'Não deu para salvar neste aparelho.'
    : favorite.value
      ? 'Loja salva nos favoritos deste aparelho.'
      : 'Loja retirada dos favoritos.'
}

defineExpose({ openRatings })
</script>

<template>
  <button
    type="button"
    class="menu-button"
    aria-label="Opções da loja"
    aria-haspopup="dialog"
    data-testid="menu-da-loja"
    @click="openMenu"
  >
    <EllipsisVerticalIcon :size="21" aria-hidden="true" />
  </button>
  <UiSheet
    v-model:open="visible"
    :title="title"
    :description="`Opções de ${name}`"
    hidden-description
  >
    <div class="pb-[calc(var(--space-5)+var(--safe-bottom))]">
      <div class="flex min-h-11 items-center gap-1 pr-14">
        <button
          v-if="view !== 'menu' && !direct"
          type="button"
          class="-ml-3 grid size-11 flex-none place-items-center rounded-full hover:bg-[var(--color-secondary)]"
          aria-label="Voltar às opções"
          @click="show('menu')"
        >
          <ChevronLeftIcon :size="21" aria-hidden="true" />
        </button>
        <h2
          ref="heading"
          tabindex="-1"
          class="min-w-0 break-words font-[var(--font-display)] text-xl font-extrabold outline-none"
        >
          {{ title }}
        </h2>
      </div>
      <template v-if="view === 'menu'">
        <ul class="mt-2">
          <li v-for="option in options" :key="option.id" class="row">
            <button type="button" @click="show(option.id)">
              <component :is="option.icon" :size="20" aria-hidden="true" /><span>{{
                option.label
              }}</span
              ><ChevronRightIcon :size="18" aria-hidden="true" />
            </button>
          </li>
          <li class="row">
            <NuxtLink :to="{ path: `/${slug}/listas`, state: { fromStore: true } }">
              <ListIcon :size="20" aria-hidden="true" /><span>Listas salvas</span
              ><ChevronRightIcon :size="18" aria-hidden="true" />
            </NuxtLink>
          </li>
          <li class="row">
            <button type="button" @click="share">
              <Share2Icon :size="20" aria-hidden="true" /><span>Compartilhar</span>
            </button>
          </li>
          <li class="row">
            <button type="button" :aria-pressed="favorite" @click="toggleFavorite">
              <HeartIcon
                :size="20"
                :class="favorite ? 'favorite' : ''"
                aria-hidden="true"
              /><span>{{ favorite ? 'Salva nos favoritos' : 'Salvar nos favoritos' }}</span>
            </button>
          </li>
        </ul>
        <p
          class="break-words text-sm text-[var(--color-primary)]"
          :class="notice ? 'py-2' : ''"
          role="status"
        >
          {{ notice }}
        </p>
        <NuxtLink
          v-if="favorites.length"
          to="/favoritas"
          class="flex min-h-11 items-center text-sm font-bold text-[var(--color-primary)] underline underline-offset-2"
          >Ver lojas favoritas</NuxtLink
        >
        <UiButton variant="outline" class="mt-3 w-full" @click="visible = false">Cancelar</UiButton>
        <!-- A loja pública separa os regionais pelo IP; a licença dos dados (CC BY) pede o crédito. -->
        <a
          v-if="publicStore"
          href="https://db-ip.com"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-3 block text-center text-xs text-[var(--color-muted)]"
          >IP Geolocation by DB-IP</a
        >
      </template>
      <div v-else class="mt-3">
        <StoreProfile v-if="view === 'perfil'" :store="store" :public-store="publicStore" />
        <StorePayments v-else-if="view === 'pagamentos'" :payments="payments" />
        <StoreHours v-else-if="view === 'horarios'" :store="store" :open="open" />
        <StoreRatings
          v-else
          :ratings="ratings"
          :loading="loadingRatings"
          :failed="ratingsFailed"
          @more="moreRatings"
          @retry="loadRatings"
        />
      </div>
    </div>
  </UiSheet>
</template>

<style scoped>
.menu-button {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-full);
}
.menu-button:hover {
  background: var(--color-secondary);
}
.row + .row {
  border-top: 1px solid var(--color-border);
}
.row button,
.row a {
  display: flex;
  width: 100%;
  min-height: 3.25rem;
  align-items: center;
  gap: var(--space-3);
  text-align: left;
  font-weight: 650;
}
.row button span,
.row a span {
  min-width: 0;
  flex: 1;
}
.row button:hover,
.row a:hover {
  color: var(--color-primary);
}
.row svg {
  flex: none;
  color: var(--color-muted);
}
.row .favorite {
  color: var(--color-danger);
  fill: currentColor;
}
</style>
