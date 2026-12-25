<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { ChevronUpIcon, LayoutGridIcon, ShapesIcon } from '@lucide/vue'
import type { StoreSection } from '../../storefront/types'

const props = defineProps<{
  sections: StoreSection[]
  link: (section: StoreSection) => RouteLocationRaw
}>()
/** Duas fileiras de cinco; passou disso, a última vaga abre o resto. */
const LIMIT = 10
const expanded = ref(false)
const overflows = computed(() => props.sections.length > LIMIT)
const visible = computed(() =>
  overflows.value && !expanded.value ? props.sections.slice(0, LIMIT - 1) : props.sections,
)
const photo = usePhoto()
</script>

<template>
  <nav aria-label="Seções da loja" data-testid="icones">
    <ul class="icon-grid">
      <li v-for="section in visible" :key="section.id">
        <NuxtLink :to="link(section)" class="icon-link" aria-current-value="false">
          <span class="icon-photo">
            <img
              v-if="section.iconeUrl"
              :src="photo(section.iconeUrl, 'p')"
              alt=""
              width="60"
              height="60"
              decoding="async"
            />
            <ShapesIcon v-else :size="24" aria-hidden="true" />
          </span>
          <span class="icon-name">{{ section.titulo }}</span>
        </NuxtLink>
      </li>
      <li v-if="overflows">
        <button
          type="button"
          class="icon-link"
          :aria-expanded="expanded"
          :aria-label="expanded ? 'Mostrar menos seções' : 'Mostrar tudo: todas as seções'"
          @click="expanded = !expanded"
        >
          <span class="icon-photo"
            ><component :is="expanded ? ChevronUpIcon : LayoutGridIcon" :size="24" />
          </span>
          <span class="icon-name">{{ expanded ? 'Menos' : 'Tudo' }}</span>
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.icon-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-3) var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.icon-link {
  display: flex;
  width: 100%;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  border-radius: var(--radius-md);
}
.icon-photo {
  display: grid;
  width: 3.75rem;
  max-width: 100%;
  aspect-ratio: 1;
  place-items: center;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  color: var(--color-primary);
  background: #fff;
}
.icon-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 0.5rem;
}
.icon-link:hover .icon-photo {
  border-color: var(--color-primary);
}
.icon-name {
  display: -webkit-box;
  width: 100%;
  overflow: hidden;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
  text-align: center;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>
