<script setup lang="ts">
import { KeyRoundIcon, MailCheckIcon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: `Esqueci minha senha — ${BRAND}` })

const email = ref('')
const enviando = ref(false)
const enviado = ref(false)
const erro = ref('')

async function enviar() {
  erro.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
    erro.value = 'Informe o e-mail que você usa para entrar no painel.'
    return
  }
  enviando.value = true
  try {
    await $fetch('/api/auth/senha/esqueci', { method: 'POST', body: { email: email.value.trim() } })
    enviado.value = true
  } catch (falha) {
    erro.value = errorMessage(falha, 'Não foi possível enviar agora. Tente de novo em instantes.')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UiCard>
    <AppLogo />
    <div
      class="mt-6 grid size-12 place-items-center rounded-[var(--radius-lg)] bg-[var(--color-secondary)] text-[var(--color-primary)]"
    >
      <MailCheckIcon v-if="enviado" :size="22" />
      <KeyRoundIcon v-else :size="22" />
    </div>
    <template v-if="enviado">
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Confira o seu e-mail</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]" data-testid="esqueci-enviado">
        Se houver uma conta com <strong>{{ email.trim() }}</strong
        >, enviamos um link para criar uma senha nova. O link vale por 1 hora. Não chegou? Veja a
        caixa de spam ou peça de novo em alguns minutos.
      </p>
      <NuxtLink to="/login"
        ><UiButton class="mt-6 w-full" size="lg">Voltar para entrar</UiButton></NuxtLink
      >
    </template>
    <template v-else>
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Esqueci minha senha</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]">
        Informe o e-mail do seu acesso ao painel. Enviamos um link para você criar uma senha nova.
      </p>
      <form class="mt-6 space-y-4" novalidate @submit.prevent="enviar">
        <label class="block text-sm font-semibold" for="email"
          >E-mail<UiInput
            id="email"
            v-model="email"
            class="mt-2"
            type="email"
            autocomplete="email"
            data-testid="esqueci-email"
        /></label>
        <p v-if="erro" role="alert" class="text-sm text-[var(--color-danger)]">{{ erro }}</p>
        <UiButton
          class="w-full"
          size="lg"
          type="submit"
          :disabled="enviando"
          data-testid="esqueci-enviar"
          >{{ enviando ? 'Enviando…' : 'Enviar o link' }}</UiButton
        >
      </form>
      <p class="mt-6 text-center text-sm text-[var(--color-muted)]">
        Lembrou?
        <NuxtLink
          to="/login"
          class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >Entrar</NuxtLink
        >
      </p>
    </template>
  </UiCard>
</template>
