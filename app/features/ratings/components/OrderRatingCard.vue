<script setup lang="ts">
import { MessageCircleIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { isSafeWhatsAppUrl } from '~/utils/whatsapp'
import StarRating from './StarRating.vue'

/** No pedido concluído: a nota que veio ou o WhatsApp com o link para pedi-la. */
const props = defineProps<{ rating: components['schemas']['AvaliacaoNoPainelResponse'] }>()
const url = computed(() =>
  props.rating.whatsappUrl && isSafeWhatsAppUrl(props.rating.whatsappUrl)
    ? props.rating.whatsappUrl
    : undefined,
)
</script>

<template>
  <UiCard class="space-y-2" data-testid="avaliacao-do-pedido">
    <h2 class="font-[var(--font-display)] text-xl font-bold">Avaliação</h2>
    <template v-if="rating.nota">
      <StarRating :value="rating.nota" />
      <p v-if="rating.comentario" class="whitespace-pre-line break-words text-sm">
        {{ rating.comentario }}
      </p>
    </template>
    <template v-else>
      <p class="text-sm text-[var(--color-muted)]">
        O cliente ainda não avaliou. Com e-mail no pedido e os avisos ligados, o link já foi
        enviado.
      </p>
      <a v-if="url" :href="url" target="_blank" rel="noopener noreferrer" class="block"
        ><UiButton variant="outline" class="w-full"
          ><MessageCircleIcon :size="18" aria-hidden="true" />Enviar link de avaliação</UiButton
        ></a
      >
    </template>
  </UiCard>
</template>
