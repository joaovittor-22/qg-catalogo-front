<script setup lang="ts">
import { ImageIcon, PlusIcon, SaveIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { measureOf } from '../utils/measure'
import SaleUnitFields from './SaleUnitFields.vue'
import WholesaleFields from './WholesaleFields.vue'
import { SEASON_OPTIONS } from '../../seasonal/seasonal'
import { productSchema, type ProductFormValue } from '../schemas/product'

type Category = components['schemas']['CategoriaResponse']
type Product = components['schemas']['ProdutoResponse']
const props = defineProps<{
  product?: Product
  saving?: boolean
  /** Loja que não vende: o que houver de atacado fica guardado, sem aparecer. */
  publicStore?: boolean
}>()
const emit = defineEmits<{ save: [value: ProductFormValue] }>()
const { data: categories, status } = await useFetch<Category[]>('/api/admin/categorias')
const form = reactive<ProductFormValue>({
  nome: props.product?.nome ?? '',
  descricao: props.product?.descricao ?? '',
  categoriaId: props.product?.categoriaId ?? 0,
  preco: props.product?.preco ?? 0,
  precoPromocional: props.product?.precoPromocional,
  precoAtacado: props.product?.precoAtacado,
  atacadoMinimo: props.product?.atacadoMinimo,
  informacoes: props.product?.informacoes ?? '',
  fotoUrl: props.product?.fotoUrl ?? '',
  ativo: props.product?.ativo ?? true,
  destaque: props.product?.destaque ?? false,
  soReembolso: props.product?.soReembolso ?? false,
  // Produto novo sem escolha: a API decide (sim no que a loja prepara, corta ou pesa).
  aceitaObservacao: props.product?.aceitaObservacao,
  // Produto novo sem escolha: a API marca pelo nome (panetone, ovo de Páscoa).
  sazonal: props.product?.sazonal,
  unidadeVenda: props.product?.unidadeVenda ?? 'UNIDADE',
  passo: measureOf(props.product ?? {}).step,
  adicionais:
    props.product?.adicionais?.map((item, index) => ({
      nome: item.nome ?? '',
      preco: item.preco ?? 0,
      ordem: item.ordem ?? index,
    })) ?? [],
})
const NOTE_OPTIONS = [
  { label: 'Pode escrever', value: 'sim' },
  { label: 'Sem o campo', value: 'nao' },
]
const noteChoice = computed({
  get: () =>
    form.aceitaObservacao === undefined ? undefined : form.aceitaObservacao ? 'sim' : 'nao',
  set: (value) => (form.aceitaObservacao = value === undefined ? undefined : value === 'sim'),
})
const issues = ref<Record<string, string>>({})
function submit() {
  const result = productSchema.safeParse(form)
  if (!result.success) {
    issues.value = Object.fromEntries(
      result.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
    )
    return
  }
  issues.value = {}
  // Sem mexer aqui, a decisão continua com a API: trocar a categoria do produto volta a contar.
  const sameNote = result.data.aceitaObservacao === props.product?.aceitaObservacao
  emit('save', { ...result.data, ...(sameNote && { aceitaObservacao: undefined }) })
}
function addExtra() {
  form.adicionais.push({ nome: '', preco: 0, ordem: form.adicionais.length })
}
</script>

<template>
  <form class="grid gap-5 xl:grid-cols-[1fr_.72fr]" @submit.prevent="submit">
    <div class="space-y-5">
      <UiCard class="space-y-4">
        <div class="flex items-center gap-3">
          <span
            class="grid size-11 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
            ><ImageIcon
          /></span>
          <div>
            <h2 class="font-[var(--font-display)] text-xl font-bold">Informações do produto</h2>
            <p class="text-sm text-[var(--color-muted)]">O essencial para aparecer no cardápio.</p>
          </div>
        </div>
        <label class="block text-sm font-bold"
          >Nome *<UiInput
            v-model="form.nome"
            class="mt-1"
            placeholder="Ex.: Cesta de café da manhã"
          /><span class="text-xs text-[var(--color-danger)]">{{ issues.nome }}</span></label
        >
        <label class="block text-sm font-bold"
          >Descrição<UiTextarea
            v-model="form.descricao"
            class="mt-1"
            placeholder="Marca ou uma frase curta, até 160 letras"
          /><span class="text-xs text-[var(--color-danger)]">{{ issues.descricao }}</span></label
        >
        <label class="block text-sm font-bold"
          >Sobre o produto<UiTextarea
            v-model="form.informacoes"
            class="mt-1 min-h-36"
            placeholder="Ingredientes, embalagem, modo de usar. Aparece na tela do produto."
          /><span class="text-xs text-[var(--color-danger)]">{{ issues.informacoes }}</span></label
        >
        <label class="block text-sm font-bold"
          >URL da foto<UiInput v-model="form.fotoUrl" class="mt-1" placeholder="https://..." /><span
            class="text-xs text-[var(--color-danger)]"
            >{{ issues.fotoUrl }}</span
          ></label
        >
      </UiCard>
      <UiCard class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="font-[var(--font-display)] text-xl font-bold">Adicionais</h2>
            <p class="text-sm text-[var(--color-muted)]">Complementos opcionais.</p>
          </div>
          <UiButton size="sm" variant="outline" @click="addExtra"
            ><PlusIcon :size="16" />Adicionar</UiButton
          >
        </div>
        <div
          v-if="!form.adicionais.length"
          class="rounded-xl border border-dashed border-[var(--color-border)] p-5 text-center text-sm text-[var(--color-muted)]"
        >
          Nenhum adicional cadastrado.
        </div>
        <div
          v-for="(extra, index) in form.adicionais"
          :key="index"
          class="grid grid-cols-[1fr_9rem_2.75rem] gap-2"
        >
          <UiInput v-model="extra.nome" aria-label="Nome do adicional" placeholder="Nome" /><UiInput
            v-model="extra.preco"
            mask="currency"
            aria-label="Preço do adicional"
          /><UiButton
            size="icon"
            variant="ghost"
            aria-label="Remover adicional"
            @click="form.adicionais.splice(index, 1)"
            ><Trash2Icon :size="17"
          /></UiButton>
        </div>
      </UiCard>
    </div>
    <div class="space-y-5">
      <UiCard class="space-y-4">
        <h2 class="font-[var(--font-display)] text-xl font-bold">Venda</h2>
        <label class="block text-sm font-bold"
          >Categoria *<UiSelect
            v-model="form.categoriaId"
            class="mt-1"
            :disabled="status === 'pending'"
            :options="
              (categories ?? [])
                .filter((c) => c.id)
                .map((c) => ({ label: c.nome ?? 'Categoria', value: c.id! }))
            "
            placeholder="Selecione"
          /><span class="text-xs text-[var(--color-danger)]">{{ issues.categoriaId }}</span></label
        >
        <div class="grid grid-cols-2 gap-3">
          <label class="text-sm font-bold"
            >Preço *<UiInput v-model="form.preco" mask="currency" class="mt-1" /></label
          ><label class="text-sm font-bold"
            >Promocional<UiInput v-model="form.precoPromocional" mask="currency" class="mt-1"
          /></label>
        </div>
        <SaleUnitFields
          v-model:unit="form.unidadeVenda"
          v-model:step="form.passo"
          :price="form.precoPromocional || form.preco"
          :error="issues.passo"
        />
        <WholesaleFields
          v-if="!publicStore"
          v-model:price="form.precoAtacado"
          v-model:minimum="form.atacadoMinimo"
          :measure="{ unit: form.unidadeVenda, step: form.passo }"
          :error="issues.precoAtacado"
        />
        <div>
          <label class="block text-sm font-bold"
            >Aparece no cardápio<UiSelect
              v-model="form.sazonal"
              class="mt-1"
              :options="SEASON_OPTIONS"
              placeholder="Decidir pelo nome do produto"
          /></label>
          <NuxtLink
            to="/admin/sazonais"
            class="mt-1 inline-block text-xs text-[var(--color-primary)] underline"
            >Ver as datas de cada época</NuxtLink
          >
        </div>
        <label class="block text-sm font-bold"
          >Observação do cliente<UiSelect
            v-model="noteChoice"
            class="mt-1"
            :options="NOTE_OPTIONS"
            placeholder="Decidir pelo tipo do produto"
          /><span class="mt-1 block text-xs font-normal text-[var(--color-muted)]"
            >O campo “Alguma observação?”, útil em bolo, salgado, pão da casa, carne e fruta.</span
          ></label
        >
        <label
          class="flex items-center justify-between rounded-xl bg-[var(--color-surface-muted)] p-3 font-bold"
          >Produto ativo<UiSwitch v-model="form.ativo"
        /></label>
        <label
          class="flex items-center justify-between rounded-xl bg-[var(--color-surface-muted)] p-3 font-bold"
          >Destacar no cardápio<UiSwitch v-model="form.destaque"
        /></label>
        <label
          class="flex items-center justify-between gap-3 rounded-xl bg-[var(--color-surface-muted)] p-3 font-bold"
          ><span
            >Sem substituto se faltar<span
              class="block text-xs font-normal text-[var(--color-muted)]"
              >Se faltar, o item não é incluído no total</span
            ></span
          ><UiSwitch v-model="form.soReembolso"
        /></label>
      </UiCard>
      <UiButton type="submit" size="lg" class="w-full" :disabled="saving"
        ><SaveIcon :size="18" />{{ saving ? 'Salvando…' : 'Salvar produto' }}</UiButton
      >
    </div>
  </form>
</template>
