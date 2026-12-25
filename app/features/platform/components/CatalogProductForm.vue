<script setup lang="ts">
import { SaveIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { catalogProductSchema } from '~/features/platform/schemas'
import SaleUnitFields from '~/features/products/components/SaleUnitFields.vue'
import { measureOf } from '~/features/products/utils/measure'

type Category = components['schemas']['CatalogoCategoriaResponse']
type ProductRequest = components['schemas']['CatalogoProdutoRequest']

const props = defineProps<{
  categories: Category[]
  initial?: Partial<ProductRequest>
  saving?: boolean
}>()
const emit = defineEmits<{ submit: [value: ProductRequest] }>()

const form = reactive({
  nome: props.initial?.nome ?? '',
  descricao: props.initial?.descricao ?? '',
  informacoes: props.initial?.informacoes ?? '',
  categoriaId: props.initial?.categoriaId ?? 0,
  precoSugerido: props.initial?.precoSugerido ?? 0,
  fotoUrl: props.initial?.fotoUrl ?? '',
  ativo: props.initial?.ativo ?? true,
  unidadeVenda: props.initial?.unidadeVenda ?? 'UNIDADE',
  passo: measureOf(props.initial ?? {}).step,
})
const errors = ref<Record<string, string>>({})
const categoryOptions = computed(() =>
  props.categories
    .filter((item) => item.id)
    .map((item) => ({ label: item.nome ?? '', value: item.id! })),
)

function submit() {
  const result = catalogProductSchema.safeParse(form)
  if (!result.success) {
    errors.value = Object.fromEntries(
      result.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
    )
    return
  }
  errors.value = {}
  emit('submit', {
    ...result.data,
    descricao: result.data.descricao || undefined,
    informacoes: result.data.informacoes || undefined,
    fotoUrl: result.data.fotoUrl || undefined,
  })
}
</script>

<template>
  <form class="mx-auto max-w-3xl" @submit.prevent="submit">
    <UiCard class="space-y-5">
      <div>
        <label class="text-sm font-bold" for="catalog-name">Nome *</label>
        <UiInput id="catalog-name" v-model="form.nome" class="mt-1" />
        <p v-if="errors.nome" class="mt-1 text-xs text-[var(--color-danger)]">{{ errors.nome }}</p>
      </div>
      <div>
        <label class="text-sm font-bold" for="catalog-description">Descrição</label>
        <UiTextarea id="catalog-description" v-model="form.descricao" class="mt-1" />
        <p v-if="errors.descricao" class="mt-1 text-xs text-[var(--color-danger)]">
          {{ errors.descricao }}
        </p>
      </div>
      <div>
        <label class="text-sm font-bold" for="catalog-information">Sobre o produto</label>
        <UiTextarea
          id="catalog-information"
          v-model="form.informacoes"
          class="mt-1 min-h-36"
          placeholder="Ingredientes, embalagem, modo de usar. A loja que importa recebe uma cópia."
        />
        <p v-if="errors.informacoes" class="mt-1 text-xs text-[var(--color-danger)]">
          {{ errors.informacoes }}
        </p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="text-sm font-bold">Categoria *</label>
          <UiSelect v-model="form.categoriaId" class="mt-1" :options="categoryOptions" />
          <p v-if="errors.categoriaId" class="mt-1 text-xs text-[var(--color-danger)]">
            {{ errors.categoriaId }}
          </p>
        </div>
        <div>
          <label class="text-sm font-bold" for="catalog-price">Preço sugerido *</label>
          <UiInput id="catalog-price" v-model="form.precoSugerido" mask="currency" class="mt-1" />
          <p v-if="errors.precoSugerido" class="mt-1 text-xs text-[var(--color-danger)]">
            {{ errors.precoSugerido }}
          </p>
        </div>
      </div>
      <SaleUnitFields
        v-model:unit="form.unidadeVenda"
        v-model:step="form.passo"
        :price="form.precoSugerido"
        :error="errors.passo"
      />
      <div>
        <label class="text-sm font-bold" for="catalog-photo">URL da foto</label>
        <UiInput id="catalog-photo" v-model="form.fotoUrl" class="mt-1" placeholder="https://..." />
        <p class="mt-1 text-xs text-[var(--color-muted)]">
          Cole o endereço (URL) de uma imagem já publicada na internet.
        </p>
        <p v-if="errors.fotoUrl" class="mt-1 text-xs text-[var(--color-danger)]">
          {{ errors.fotoUrl }}
        </p>
      </div>
      <label class="flex items-center justify-between font-bold"
        >Produto ativo<UiSwitch v-model="form.ativo"
      /></label>
      <UiButton class="w-full" type="submit" :disabled="saving || !categories.length">
        <SaveIcon :size="17" />{{ saving ? 'Salvando…' : 'Salvar produto' }}
      </UiButton>
    </UiCard>
  </form>
</template>
