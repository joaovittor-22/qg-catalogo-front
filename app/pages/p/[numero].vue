<script setup lang="ts">
/**
 * T1.10: o link "Confirmar no painel" da mensagem do WhatsApp. Abre a confirmação com o pedido
 * já buscado, para o atendente conferir. Não confirma sozinho: um toque sem querer na conversa
 * não pode aceitar um pedido que ninguém leu. Deslogado, o middleware leva ao login e volta.
 */
definePageMeta({ middleware: 'auth' })
const route = useRoute()
await navigateTo(
  { path: '/admin/pedidos', query: { confirmar: String(route.params.numero ?? '') } },
  { replace: true },
)
</script>

<template>
  <div />
</template>
