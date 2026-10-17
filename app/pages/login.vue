<script setup lang="ts">
import { LockKeyholeIcon } from '@lucide/vue'
import { useAuth } from '~/features/auth/composables/useAuth'
import { errorMessage } from '~/features/billing/utils/errors'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Entrar — Mesa' })
const route = useRoute()
const { login, pending } = useAuth()
const email = ref('')
const password = ref('')
const error = ref('')

function safeRedirect(value: unknown): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/admin'
}

async function submit() {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'Informe e-mail e senha.'
    return
  }
  try {
    await login(email.value, password.value)
    await navigateTo(safeRedirect(route.query.redirect))
  } catch (falha) {
    const status = (falha as { statusCode?: number } | null)?.statusCode
    error.value =
      status === 429
        ? errorMessage(falha, 'Muitas tentativas. Aguarde alguns minutos e tente de novo.')
        : 'Não foi possível entrar. Confira suas credenciais.'
  }
}
</script>

<template>
  <div class="contents">
    <AppLoadingOverlay :show="pending" label="Abrindo o caixa…" />
    <UiCard>
      <AppLogo />
      <div
        class="mt-6 grid size-12 place-items-center rounded-[var(--radius-lg)] bg-[var(--color-secondary)] text-[var(--color-primary)]"
      >
        <LockKeyholeIcon :size="22" />
      </div>
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Bem-vindo de volta</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]">Acesse o painel seguro da sua loja.</p>
      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <label class="block text-sm font-semibold" for="email"
          >E-mail<UiInput id="email" v-model="email" class="mt-2" type="email" autocomplete="email"
        /></label>
        <label class="block text-sm font-semibold" for="password"
          >Senha<UiInput
            id="password"
            v-model="password"
            class="mt-2"
            type="password"
            autocomplete="current-password"
        /></label>
        <p v-if="error" role="alert" class="text-sm text-[var(--color-danger)]">{{ error }}</p>
        <p class="-mt-1 text-right text-sm">
          <NuxtLink
            to="/esqueci-senha"
            class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
            data-testid="esqueci-senha"
            >Esqueci minha senha</NuxtLink
          >
        </p>
        <UiButton class="w-full" size="lg" type="submit" :disabled="pending">{{
          pending ? 'Entrando…' : 'Entrar'
        }}</UiButton>
      </form>
      <p class="mt-6 text-center text-sm text-[var(--color-muted)]">
        Ainda não tem uma loja?
        <NuxtLink
          to="/cadastro"
          class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
          data-testid="criar-conta"
          >Criar minha conta</NuxtLink
        >
      </p>
    </UiCard>
  </div>
</template>
