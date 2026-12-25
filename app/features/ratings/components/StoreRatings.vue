<script setup lang="ts">
import type { Ratings } from '../ratings'
import { formatDate } from '~/utils/date'
import RatingSummary from './RatingSummary.vue'
import StarRating from './StarRating.vue'

/** As avaliações que o visitante lê: só apresenta; quem busca é o menu. */
defineProps<{ ratings?: Ratings; loading?: boolean; failed?: boolean }>()
defineEmits<{ more: []; retry: [] }>()
</script>

<template>
  <div>
    <p v-if="failed && !ratings" role="alert" class="text-sm">
      Não deu para carregar as avaliações.
      <button type="button" class="min-h-11 font-bold underline" @click="$emit('retry')">
        Tentar de novo
      </button>
    </p>
    <p v-else-if="!ratings" class="py-6 text-sm text-[var(--color-muted)]" role="status">
      Carregando avaliações…
    </p>
    <p v-else-if="!ratings.total" class="text-sm text-[var(--color-muted)]">
      Ninguém avaliou esta loja ainda. Quem compra recebe um link para avaliar quando o pedido é
      concluído.
    </p>
    <template v-else>
      <RatingSummary :average="ratings.media" :total="ratings.total" :per-star="ratings.porNota" />
      <p class="mt-3 text-xs text-[var(--color-muted)]">
        Só avalia quem fez um pedido confirmado e entregue pela loja.
      </p>
      <ul class="mt-3">
        <li
          v-for="rating in ratings.itens"
          :key="rating.id"
          class="border-t border-[var(--color-border)] py-3"
          data-testid="avaliacao"
        >
          <div class="flex items-center justify-between gap-3">
            <strong class="truncate">{{ rating.nome }}</strong>
            <span class="flex-none text-xs text-[var(--color-muted)]">{{
              formatDate(rating.criadaEm ?? '')
            }}</span>
          </div>
          <StarRating class="mt-1" :value="rating.nota ?? 0" :size="14" />
          <p v-if="rating.comentario" class="mt-1 whitespace-pre-line break-words text-sm">
            {{ rating.comentario }}
          </p>
        </li>
      </ul>
      <p v-if="failed" role="alert" class="mb-2 text-sm text-[var(--color-danger)]">
        Não deu para carregar o resto. Tente de novo.
      </p>
      <UiButton
        v-if="ratings.temMais"
        variant="outline"
        class="w-full"
        :disabled="loading"
        @click="$emit('more')"
        >{{ loading ? 'Carregando…' : 'Ver mais avaliações' }}</UiButton
      >
    </template>
  </div>
</template>
