<script setup lang="ts">
import { ExternalLinkIcon, MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from '@lucide/vue'
import type { StoreProfile } from '../../storefront/types'
import ReferenceStoreNotice from '../../storefront/components/ReferenceStoreNotice.vue'
import { formatCurrency } from '~/utils/currency'
import { formatPhone, phoneToE164Digits } from '~/utils/phone'
import { instagramHandle, storeAddress } from '../store-menu'

const props = defineProps<{
  store: StoreProfile
  /** Loja pública não vende: sem pedido mínimo, frete nem dados de vendedor. */
  publicStore?: boolean
}>()
const address = computed(() => storeAddress(props.store))
const instagram = computed(() => instagramHandle(props.store.instagram))
const contacts = computed(() => {
  const { whatsapp, telefone, email } = props.store
  return [
    whatsapp && {
      icon: MessageCircleIcon,
      label: 'WhatsApp',
      text: formatPhone(whatsapp),
      href: `https://wa.me/${phoneToE164Digits(whatsapp)}`,
      external: true,
    },
    telefone && {
      icon: PhoneIcon,
      label: 'Telefone',
      text: formatPhone(telefone),
      href: `tel:+${phoneToE164Digits(telefone)}`,
    },
    email && { icon: MailIcon, label: 'E-mail', text: email, href: `mailto:${email}` },
    instagram.value && {
      icon: ExternalLinkIcon,
      label: 'Instagram',
      text: `@${instagram.value}`,
      href: `https://www.instagram.com/${instagram.value}/`,
      external: true,
    },
  ].filter((contact) => typeof contact === 'object')
})
</script>

<template>
  <div class="space-y-4">
    <p v-if="store.descricao" class="whitespace-pre-line break-words">{{ store.descricao }}</p>
    <ReferenceStoreNotice v-if="publicStore" type="PUBLICA" />
    <p v-if="address" class="flex gap-3">
      <MapPinIcon
        :size="19"
        class="mt-0.5 flex-none text-[var(--color-primary)]"
        aria-hidden="true"
      /><span class="min-w-0 break-words">{{ address }}</span>
    </p>
    <ul v-if="contacts.length">
      <li v-for="contact in contacts" :key="contact.label">
        <a
          :href="contact.href"
          class="flex min-h-11 items-center gap-3 font-semibold hover:underline"
          :target="contact.external ? '_blank' : undefined"
          :rel="contact.external ? 'noopener noreferrer' : undefined"
          ><component
            :is="contact.icon"
            :size="19"
            class="flex-none text-[var(--color-primary)]"
            aria-hidden="true"
          /><span class="sr-only">{{ contact.label }}:</span
          ><span class="min-w-0 break-words">{{ contact.text }}</span></a
        >
      </li>
    </ul>
    <template v-if="!publicStore">
      <dl class="space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
        <div v-if="store.pedidoMinimo" class="flex justify-between gap-3">
          <dt>Pedido mínimo</dt>
          <dd class="font-bold">{{ formatCurrency(store.pedidoMinimo) }}</dd>
        </div>
        <div v-if="store.freteGratisAPartir" class="flex justify-between gap-3">
          <dt>Entrega grátis a partir de</dt>
          <dd class="font-bold">{{ formatCurrency(store.freteGratisAPartir) }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>Retirada no local</dt>
          <dd class="font-bold">{{ store.aceitaRetirada ? 'Sim' : 'Não' }}</dd>
        </div>
      </dl>
      <p v-if="store.razaoSocial || store.cnpj" class="text-xs text-[var(--color-muted)]">
        {{ store.razaoSocial }}<template v-if="store.razaoSocial && store.cnpj"> · </template
        ><template v-if="store.cnpj">CNPJ {{ store.cnpj }}</template>
      </p>
    </template>
  </div>
</template>
