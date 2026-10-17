<script setup lang="ts">
import LegalDocumentPage from '~/features/legal/components/LegalDocumentPage.vue'

// Aviso de privacidade para quem compra nas lojas: é o link do checkout.
definePageMeta({ layout: 'auth', wide: true })
</script>

<template>
  <LegalDocumentPage type="privacidade-clientes" />
</template>
