<script setup lang="ts">
import { CheckCircle2Icon, KeyRoundIcon, LinkIcon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'
import { PASSWORD_MESSAGE, isStrongPassword } from '~/utils/password'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: `Criar senha nova — ${BRAND}` })

const route = useRoute()
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
type Estado = 'conferindo' | 'valido' | 'invalido' | 'pronto'
const estado = ref<Estado>('conferindo')
const senha = ref('')
const confirmar = ref('')
const erro = ref('')
const enviando = ref(false)

onMounted(async () => {
  if (!token.value) {
    estado.value = 'invalido'
    return
  }
  try {
    await $fetch('/api/auth/senha/validar', { method: 'POST', body: { token: token.value } })
    estado.value = 'valido'
  } catch {
    estado.value = 'invalido'
  }
})

async function salvar() {
  erro.value = ''
  if (!isStrongPassword(senha.value)) {
    erro.value = PASSWORD_MESSAGE
    return
  }
  if (senha.value !== confirmar.value) {
    erro.value = 'As senhas não são iguais.'
    return
  }
  enviando.value = true
  try {
    await $fetch('/api/auth/senha/redefinir', {
      method: 'POST',
      body: { token: token.value, senha: senha.value },
    })
    estado.value = 'pronto'
  } catch (falha) {
    const status = (falha as { statusCode?: number } | null)?.statusCode
    if (status === 422) estado.value = 'invalido'
    else erro.value = errorMessage(falha, 'Não foi possível salvar agora. Tente de novo.')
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
      <CheckCircle2Icon v-if="estado === 'pronto'" :size="22" />
      <LinkIcon v-else-if="estado === 'invalido'" :size="22" />
      <KeyRoundIcon v-else :size="22" />
    </div>

    <p v-if="estado === 'conferindo'" class="mt-4 text-sm text-[var(--color-muted)]">
      Conferindo o link…
    </p>

    <template v-else-if="estado === 'invalido'">
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Link inválido ou expirado</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]" data-testid="redefinir-invalido">
        O link de redefinição vale por 1 hora e só pode ser usado uma vez. Peça um novo para criar a
        sua senha.
      </p>
      <NuxtLink to="/esqueci-senha"
        ><UiButton class="mt-6 w-full" size="lg">Pedir um novo link</UiButton></NuxtLink
      >
    </template>

    <template v-else-if="estado === 'pronto'">
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Senha alterada</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]" data-testid="redefinir-pronto">
        Pronto. Entre com a senha nova. Por segurança, as sessões abertas antes da troca foram
        encerradas.
      </p>
      <NuxtLink to="/login"><UiButton class="mt-6 w-full" size="lg">Entrar</UiButton></NuxtLink>
    </template>

    <template v-else>
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Criar senha nova</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]">
        Depois de salvar, entre com a senha nova.
      </p>
      <form class="mt-6 space-y-4" novalidate @submit.prevent="salvar">
        <label class="block text-sm font-semibold" for="senha"
          >Senha nova<UiInput
            id="senha"
            v-model="senha"
            class="mt-2"
            type="password"
            autocomplete="new-password"
            data-testid="redefinir-senha"
        /></label>
        <PasswordRules :password="senha" />
        <label class="block text-sm font-semibold" for="confirmar"
          >Repita a senha<UiInput
            id="confirmar"
            v-model="confirmar"
            class="mt-2"
            type="password"
            autocomplete="new-password"
            data-testid="redefinir-confirmar"
        /></label>
        <p v-if="erro" role="alert" class="text-sm text-[var(--color-danger)]">{{ erro }}</p>
        <UiButton
          class="w-full"
          size="lg"
          type="submit"
          :disabled="enviando"
          data-testid="redefinir-salvar"
          >{{ enviando ? 'Salvando…' : 'Salvar senha nova' }}</UiButton
        >
      </form>
    </template>
  </UiCard>
</template>
