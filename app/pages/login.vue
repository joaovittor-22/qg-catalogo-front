<script setup lang="ts">
import { LockKeyholeIcon, MailCheckIcon } from '@lucide/vue'
import EmailCodeForm from '~/features/auth/components/EmailCodeForm.vue'
import { useAuth, type LoginStep } from '~/features/auth/composables/useAuth'
import { errorMessage } from '~/features/billing/utils/errors'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: `Entrar — ${BRAND}` })
const route = useRoute()
const { login, loginAtendente, confirmCode, setCodeEmail, resendCode, pending } = useAuth()
// Atendente entra como o entregador: empresa + usuário + senha.
const attendant = ref(route.query.perfil === 'atendente')
const company = ref('')
const username = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
// O admin entra em dois passos: a senha e o código que vai para o e-mail. No primeiro acesso
// falta também dizer qual e-mail recebe os códigos.
const step = ref<'SENHA' | Exclude<LoginStep, 'SESSAO'>>('SENHA')
const codeEmail = ref('')
const notice = ref('')

const enter = () => navigateTo(safeRedirect(route.query.redirect))
function restart() {
  step.value = 'SENHA'
  password.value = ''
  error.value = ''
  notice.value = ''
}
/** Roda um passo do código e mostra a mensagem da API quando ele não dá certo. */
async function attempt(action: () => Promise<unknown>, fallback: string) {
  error.value = ''
  notice.value = ''
  try {
    await action()
    return true
  } catch (failure) {
    error.value = errorMessage(failure, fallback)
    return false
  }
}
async function submitCode(code: string) {
  if (await attempt(() => confirmCode(code), 'Não foi possível conferir o código.')) await enter()
}
async function submitCodeEmail() {
  const address = codeEmail.value.trim()
  if (!/^\S+@\S+\.\S+$/.test(address)) {
    error.value = 'Informe um e-mail que você consegue abrir.'
    return
  }
  if (await attempt(() => setCodeEmail(address), 'Não foi possível usar este e-mail.'))
    step.value = 'CODIGO'
}
async function resend() {
  if (await attempt(resendCode, 'Não foi possível enviar outro código.'))
    notice.value = 'Enviamos outro código. O anterior não vale mais.'
}

async function submit() {
  error.value = ''
  if (
    attendant.value
      ? !company.value || !username.value || !password.value
      : !email.value || !password.value
  ) {
    error.value = attendant.value
      ? 'Informe o código da empresa, o usuário e a senha.'
      : 'Informe e-mail e senha.'
    return
  }
  try {
    if (attendant.value) {
      await loginAtendente(company.value, username.value, password.value)
    } else {
      const next = await login(email.value, password.value)
      if (next !== 'SESSAO') {
        step.value = next
        return
      }
    }
    await enter()
  } catch (falha) {
    const status = (falha as { statusCode?: number } | null)?.statusCode
    error.value =
      status === 429 || status === 503
        ? errorMessage(falha, 'Muitas tentativas. Aguarde alguns minutos e tente de novo.')
        : attendant.value
          ? 'Empresa, usuário ou senha inválidos.'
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
        <LockKeyholeIcon v-if="step === 'SENHA'" :size="22" />
        <MailCheckIcon v-else :size="22" />
      </div>
      <template v-if="step === 'CODIGO'">
        <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Confira o seu e-mail</h1>
        <p class="mt-2 text-sm text-[var(--color-muted)]" data-testid="etapa-codigo">
          Enviamos um código de 6 números para o e-mail de segurança da conta. Ele vale por 15
          minutos. Não chegou? Veja a caixa de spam.
        </p>
        <EmailCodeForm
          :error="error"
          :notice="notice"
          :pending="pending"
          submit-label="Entrar"
          @confirm="submitCode"
          @resend="resend"
          @back="restart"
        />
      </template>
      <template v-else-if="step === 'INFORMAR_EMAIL'">
        <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Proteja a sua conta</h1>
        <p class="mt-2 text-sm text-[var(--color-muted)]" data-testid="etapa-email">
          A partir de agora, além da senha, você entra com um código que chega por e-mail. Informe
          um e-mail que você consegue abrir: os códigos e o link de senha nova vão para ele. O seu
          login continua o mesmo.
        </p>
        <form class="mt-6 space-y-4" novalidate @submit.prevent="submitCodeEmail">
          <label class="block text-sm font-semibold" for="code-email"
            >E-mail para receber os códigos<UiInput
              id="code-email"
              v-model="codeEmail"
              class="mt-2"
              type="email"
              autocomplete="email"
              data-testid="email-codigo"
          /></label>
          <p v-if="error" role="alert" class="text-sm text-[var(--color-danger)]">{{ error }}</p>
          <UiButton
            class="w-full"
            size="lg"
            type="submit"
            :disabled="pending"
            data-testid="enviar-codigo"
            >{{ pending ? 'Enviando…' : 'Enviar o código' }}</UiButton
          >
        </form>
      </template>
      <template v-else>
        <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Bem-vindo de volta</h1>
        <p class="mt-2 text-sm text-[var(--color-muted)]">Acesse o painel seguro da sua loja.</p>
        <div
          class="mt-4 grid grid-cols-2 gap-1 rounded-full bg-[var(--color-surface-muted)] p-1"
          role="group"
          aria-label="Perfil de acesso"
        >
          <button
            v-for="option in [
              { value: false, label: 'Lojista' },
              { value: true, label: 'Atendente' },
            ]"
            :key="option.label"
            type="button"
            class="rounded-full px-3 py-2 text-sm font-bold transition"
            :class="
              attendant === option.value
                ? 'bg-[var(--color-surface)] shadow'
                : 'text-[var(--color-muted)]'
            "
            :aria-pressed="attendant === option.value"
            :data-testid="`perfil-${option.value ? 'atendente' : 'lojista'}`"
            @click="((attendant = option.value), (error = ''))"
          >
            {{ option.label }}
          </button>
        </div>
        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <template v-if="attendant">
            <label class="block text-sm font-semibold" for="company"
              >Código da empresa<UiInput
                id="company"
                v-model="company"
                class="mt-2"
                autocomplete="off"
                autocapitalize="none"
                placeholder="Informado pelo administrador da loja"
            /></label>
            <label class="block text-sm font-semibold" for="username"
              >Usuário<UiInput
                id="username"
                v-model="username"
                class="mt-2"
                autocomplete="username"
                autocapitalize="none"
            /></label>
          </template>
          <label v-else class="block text-sm font-semibold" for="email"
            >E-mail<UiInput
              id="email"
              v-model="email"
              class="mt-2"
              type="email"
              autocomplete="email"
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
          <p v-if="!attendant" class="-mt-1 text-right text-sm">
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
        <p v-if="attendant" class="mt-4 text-center text-sm text-[var(--color-muted)]">
          Esqueceu a senha? Peça ao administrador da loja para definir uma nova.
        </p>
        <p v-else class="mt-6 text-center text-sm text-[var(--color-muted)]">
          Ainda não tem uma loja?
          <NuxtLink
            to="/cadastro"
            class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
            data-testid="criar-conta"
            >Criar minha conta</NuxtLink
          >
        </p>
      </template>
    </UiCard>
  </div>
</template>
