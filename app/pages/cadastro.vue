<script setup lang="ts">
import { MailCheckIcon, StoreIcon } from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { errorMessage } from '~/features/billing/utils/errors'
import EmailCodeForm from '~/features/auth/components/EmailCodeForm.vue'
import { useAuth } from '~/features/auth/composables/useAuth'
import {
  emptySignupForm,
  signupSchema,
  toSignupRequest,
  type SignupForm,
} from '~/features/signup/schemas'
import { useSuggestedSections } from '~/features/sections/composables/useSuggestedSections'
import SuggestedSections from '~/features/sections/components/SuggestedSections.vue'
import { sectionsProblem, toRequest } from '~/features/sections/sections'
import { RESERVED_SLUGS, SLUG_PATTERN, slugify } from '~/features/signup/utils'
import { savedOrigin, useOriginVisit } from '~/features/origin/origin'
import { BUSINESS_TYPES } from '~/features/company/business-type'
import { BRAZIL_TIMEZONES, timezoneForUf } from '~/features/company/timezones'
import type { components } from '../../shared/api/generated/schema'

definePageMeta({ layout: 'auth', middleware: 'guest', wide: true })
usePageSeo(() => ({
  title: `Criar cardápio digital grátis para a sua loja — ${BRAND}`,
  description:
    'Crie o cardápio online da sua loja com o CNPJ, importe produtos com foto e receba pedidos pelo WhatsApp. Comece no plano grátis, sem cartão de crédito.',
  path: '/cadastro',
}))

useOriginVisit()
const { signup, confirmSignup, resendCode, pending } = useAuth()

// Depois dos dados vem o código do e-mail: a loja só é criada com ele. A tela é a mesma quando
// o e-mail ou o CNPJ já têm cadastro; quem explica é a mensagem que chega no e-mail.
const waitingCode = ref(false)
const codeError = ref('')
const codeNotice = ref('')
async function submitCode(code: string) {
  codeError.value = ''
  codeNotice.value = ''
  try {
    await confirmSignup(code)
    await navigateTo('/admin')
  } catch (error) {
    codeError.value = errorMessage(error, 'Não foi possível conferir o código.')
  }
}
async function resend() {
  codeError.value = ''
  try {
    await resendCode()
    codeNotice.value = 'Pedido feito. Se chegar um código novo, o anterior não vale mais.'
  } catch (error) {
    codeNotice.value = ''
    codeError.value = errorMessage(error, 'Não foi possível enviar de novo.')
  }
}

// As versões em vigor dos termos e da política: o aceite vale para o texto que a pessoa leu.
const { data: legal, refresh: refreshLegal } = await useFetch<
  components['schemas']['ResumoResponse'][]
>('/api/legal', { key: 'legal-versoes' })
const termsVersion = computed(() => legal.value?.find((d) => d.tipo === 'TERMOS_DE_USO')?.versao)
const privacyVersion = computed(
  () => legal.value?.find((d) => d.tipo === 'POLITICA_DE_PRIVACIDADE')?.versao,
)
const message = ref('')
const sections = await useSuggestedSections()

const { errors, defineField, handleSubmit, setFieldValue, setFieldError, submitCount } =
  useForm<SignupForm>({
    validationSchema: toTypedSchema(signupSchema),
    initialValues: emptySignupForm(),
  })

// Enquanto a pessoa digita, não aponta erro de campo que ainda está incompleto: o erro
// aparece ao sair do campo e, daí em diante, some assim que ela corrige.
const lazy = (state: { errors: string[] }) => ({ validateOnModelUpdate: state.errors.length > 0 })
const [cnpj, cnpjAttrs] = defineField('cnpj', lazy)
const [razaoSocial, razaoSocialAttrs] = defineField('razaoSocial', lazy)
const [nomeLoja, nomeLojaAttrs] = defineField('nomeLoja', lazy)
const [slug, slugAttrs] = defineField('slug', lazy)
const [telefoneLoja, telefoneLojaAttrs] = defineField('telefoneLoja', lazy)
const [ramo, ramoAttrs] = defineField('ramo', lazy)
const [naBusca] = defineField('naBusca')
const [cep, cepAttrs] = defineField('cep', lazy)
const [rua, ruaAttrs] = defineField('rua', lazy)
const [numero, numeroAttrs] = defineField('numero', lazy)
const [complemento, complementoAttrs] = defineField('complemento', lazy)
const [bairro, bairroAttrs] = defineField('bairro', lazy)
const [cidade, cidadeAttrs] = defineField('cidade', lazy)
const [uf, ufAttrs] = defineField('uf', lazy)
const [nomeResponsavel, nomeResponsavelAttrs] = defineField('nomeResponsavel', lazy)
const [cpf, cpfAttrs] = defineField('cpf', lazy)
const [celular, celularAttrs] = defineField('celular', lazy)
const [email, emailAttrs] = defineField('email', lazy)
const [senha, senhaAttrs] = defineField('senha', lazy)
const [confirmarSenha, confirmarSenhaAttrs] = defineField('confirmarSenha', lazy)
const [aceitaTermos] = defineField('aceitaTermos')
const [fuso] = defineField('fuso')
const [cupom, cupomAttrs] = defineField('cupom', lazy)

// O link de indicação já traz o cupom. Quem não tem deixa o campo vazio.
const couponStatus = ref<'idle' | 'checking' | 'valid' | 'invalid'>('idle')
let couponTimer: ReturnType<typeof setTimeout> | undefined
async function checkCoupon(code: string) {
  try {
    const { valido } = await $fetch<{ valido: boolean }>('/api/auth/cadastro/cupom', {
      query: { codigo: code },
    })
    if (code === (cupom.value ?? '').trim()) couponStatus.value = valido ? 'valid' : 'invalid'
  } catch {
    // Sem a conferência a pessoa segue: a API confere de novo ao cadastrar.
    couponStatus.value = 'idle'
  }
}
watch(cupom, (value) => {
  clearTimeout(couponTimer)
  const code = (value ?? '').trim()
  // O cupom tem 8 letras e números: antes disso ainda está sendo digitado.
  if (code.replace(/[^a-z0-9]/gi, '').length < 8) {
    couponStatus.value = 'idle'
    return
  }
  couponStatus.value = 'checking'
  couponTimer = setTimeout(() => checkCoupon(code), 400)
})
onMounted(() => {
  const fromLink = useRoute().query.cupom
  if (typeof fromLink === 'string' && fromLink) cupom.value = fromLink.slice(0, 20)
})
onBeforeUnmount(() => clearTimeout(couponTimer))

// O fuso acompanha o estado do endereço (Manaus, Acre...) até a pessoa escolher outro.
const timezoneEdited = ref(false)
watch(uf, (value) => {
  if (!timezoneEdited.value) fuso.value = timezoneForUf(String(value ?? ''))
})
function onTimezoneChange(event: Event) {
  timezoneEdited.value = true
  fuso.value = (event.target as HTMLSelectElement).value
}

// CEP completo preenche rua, bairro, cidade e estado.
const cepLookup = useCepLookup((endereco) => {
  rua.value = endereco.rua || rua.value
  bairro.value = endereco.bairro || bairro.value
  cidade.value = endereco.cidade
  uf.value = endereco.uf
})
cepLookup.observar(cep as Ref<string>)

// O endereço do cardápio nasce do nome da loja, até a pessoa escrever o dela.
const slugEdited = ref(false)
watch(nomeLoja, (name) => {
  if (!slugEdited.value) setFieldValue('slug', slugify(name ?? ''))
})
function onSlugInput(value: string | number | undefined) {
  slugEdited.value = true
  slug.value = String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
}
function onUfInput(value: string | number | undefined) {
  uf.value = String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 2)
}

// Confere se o endereço está livre, sem a pessoa precisar enviar o formulário.
type SlugState = { status: 'idle' | 'checking' | 'free' | 'taken'; reason: string }
const slugState = ref<SlugState>({ status: 'idle', reason: '' })
let slugTimer: ReturnType<typeof setTimeout> | undefined
watch(slug, (value) => {
  clearTimeout(slugTimer)
  const current = (value ?? '').trim()
  if (!SLUG_PATTERN.test(current) || RESERVED_SLUGS.includes(current)) {
    slugState.value = { status: 'idle', reason: '' }
    return
  }
  slugState.value = { status: 'checking', reason: '' }
  slugTimer = setTimeout(async () => {
    try {
      const answer = await $fetch<{ slug: string; disponivel: boolean; motivo?: string }>(
        '/api/auth/cadastro/slug-disponivel',
        { query: { slug: current } },
      )
      if (answer.slug !== (slug.value ?? '').trim()) return
      slugState.value = answer.disponivel
        ? { status: 'free', reason: '' }
        : { status: 'taken', reason: answer.motivo ?? 'Este endereço já está em uso.' }
    } catch {
      // Sem a conferência a pessoa segue: a API confere de novo ao cadastrar.
      slugState.value = { status: 'idle', reason: '' }
    }
  }, 400)
})
onBeforeUnmount(() => clearTimeout(slugTimer))

const storeHost = `${useSiteUrl().replace(/^https?:\/\//, '')}/`
const slugError = computed(
  () => errors.value.slug || (slugState.value.status === 'taken' ? slugState.value.reason : ''),
)

const submit = handleSubmit(
  async (form) => {
    message.value = ''
    if (slugState.value.status === 'taken') {
      setFieldError('slug', slugState.value.reason)
      return
    }
    if (!termsVersion.value || !privacyVersion.value) {
      await refreshLegal()
      message.value =
        'Não foi possível carregar os termos de uso. Recarregue a página e tente de novo.'
      return
    }
    message.value = sectionsProblem(sections.value ?? [])
    if (message.value) return
    try {
      await signup(
        toSignupRequest(
          form,
          { termosVersao: termsVersion.value, privacidadeVersao: privacyVersion.value },
          sections.value && toRequest(sections.value),
          savedOrigin(),
        ),
      )
      codeError.value = ''
      codeNotice.value = ''
      waitingCode.value = true
      window.scrollTo({ top: 0 })
    } catch (error) {
      message.value = errorMessage(error, 'Não foi possível criar a loja agora. Tente de novo.')
      // Se os textos mudaram enquanto a pessoa preenchia, ela precisa ler e aceitar de novo.
      const before = `${termsVersion.value}-${privacyVersion.value}`
      await refreshLegal()
      if (before !== `${termsVersion.value}-${privacyVersion.value}`) aceitaTermos.value = false
    }
  },
  () => {
    message.value = 'Confira os campos destacados abaixo.'
  },
)
watch(submitCount, () => {
  message.value = ''
})

const errorClass = 'mt-1 block text-xs font-normal text-[var(--color-danger)]'
</script>

<template>
  <div class="contents">
    <AppLoadingOverlay :show="pending" label="Criando a sua loja…" />
    <UiCard v-if="waitingCode">
      <AppLogo />
      <div
        class="mt-6 grid size-12 place-items-center rounded-[var(--radius-lg)] bg-[var(--color-secondary)] text-[var(--color-primary)]"
      >
        <MailCheckIcon :size="22" />
      </div>
      <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Confira o seu e-mail</h1>
      <p class="mt-2 text-sm text-[var(--color-muted)]" data-testid="etapa-codigo">
        Enviamos uma mensagem para <strong>{{ email }}</strong
        >. Digite o código de 6 números para criar a loja; ele vale por 15 minutos. Se a mensagem
        não trouxer um código, ela explica o que fazer. Não chegou? Veja a caixa de spam.
      </p>
      <EmailCodeForm
        :error="codeError"
        :notice="codeNotice"
        :pending="pending"
        submit-label="Criar minha loja"
        @confirm="submitCode"
        @resend="resend"
        @back="waitingCode = false"
      />
    </UiCard>
    <form
      v-show="!waitingCode"
      novalidate
      class="space-y-4"
      data-testid="cadastro"
      @submit.prevent="submit"
    >
      <UiCard>
        <AppLogo />
        <div
          class="mt-6 grid size-12 place-items-center rounded-[var(--radius-lg)] bg-[var(--color-secondary)] text-[var(--color-primary)]"
        >
          <StoreIcon :size="22" />
        </div>
        <h1 class="mt-4 font-[var(--font-display)] text-3xl font-bold">Crie a sua loja</h1>
        <p class="mt-2 text-sm text-[var(--color-muted)]">
          Preencha os dados abaixo para ter o seu cardápio no ar. Você começa no plano grátis, sem
          cartão.
        </p>
      </UiCard>

      <p
        v-if="message"
        role="alert"
        data-testid="cadastro-erro"
        class="rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
      >
        {{ message }}
      </p>

      <UiCard class="space-y-4">
        <h2 class="font-[var(--font-display)] text-xl font-bold">Sobre a loja</h2>
        <label class="block text-sm font-semibold"
          >CNPJ<UiInput
            v-model="cnpj"
            v-bind="cnpjAttrs"
            mask="cnpj"
            class="mt-1"
            placeholder="00.000.000/0000-00"
            autocomplete="off"
            data-testid="cnpj"
          /><span v-if="errors.cnpj" :class="errorClass">{{ errors.cnpj }}</span></label
        >
        <label class="block text-sm font-semibold"
          >Nome da loja<UiInput
            v-model="nomeLoja"
            v-bind="nomeLojaAttrs"
            class="mt-1"
            placeholder="Como os clientes conhecem a sua loja"
            autocomplete="organization"
            data-testid="nome-loja"
          /><span v-if="errors.nomeLoja" :class="errorClass">{{ errors.nomeLoja }}</span></label
        >
        <label class="block text-sm font-semibold"
          >Tipo de comércio
          <select
            v-model="ramo"
            v-bind="ramoAttrs"
            class="mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-normal"
            data-testid="ramo"
          >
            <option value="" disabled>Escolha</option>
            <option v-for="type in BUSINESS_TYPES" :key="type.value" :value="type.value">
              {{ type.label }}
            </option></select
          ><span v-if="errors.ramo" :class="errorClass">{{ errors.ramo }}</span></label
        >
        <label class="block text-sm font-semibold"
          >Razão social <span class="font-normal text-[var(--color-muted)]">(opcional)</span
          ><UiInput
            v-model="razaoSocial"
            v-bind="razaoSocialAttrs"
            class="mt-1"
            placeholder="Nome registrado no CNPJ"
            data-testid="razao-social"
          /><span v-if="errors.razaoSocial" :class="errorClass">{{
            errors.razaoSocial
          }}</span></label
        >
        <div>
          <label class="block text-sm font-semibold" for="slug">Endereço do seu cardápio</label>
          <div class="mt-1 flex items-center gap-2">
            <span class="shrink-0 text-sm text-[var(--color-muted)]" data-testid="slug-prefixo">{{
              storeHost
            }}</span>
            <UiInput
              id="slug"
              :model-value="slug"
              v-bind="slugAttrs"
              placeholder="nome-da-loja"
              autocapitalize="none"
              autocomplete="off"
              spellcheck="false"
              data-testid="slug"
              @update:model-value="onSlugInput"
            />
          </div>
          <p
            v-if="slugState.status === 'checking'"
            class="mt-1 text-xs text-[var(--color-muted)]"
            data-testid="slug-status"
          >
            Conferindo o endereço…
          </p>
          <p
            v-else-if="slugState.status === 'free' && !errors.slug"
            class="mt-1 text-xs font-semibold text-[var(--color-success)]"
            data-testid="slug-status"
          >
            Endereço disponível.
          </p>
          <p v-else-if="slugError" :class="errorClass" data-testid="slug-status">
            {{ slugError }}
          </p>
          <p v-else class="mt-1 text-xs text-[var(--color-muted)]">
            É o link que os seus clientes vão abrir. Depois de criado, não muda.
          </p>
        </div>
        <label class="block text-sm font-semibold"
          >Telefone ou WhatsApp da loja<UiInput
            v-model="telefoneLoja"
            v-bind="telefoneLojaAttrs"
            mask="phone"
            type="tel"
            class="mt-1"
            placeholder="+55 (11) 91234-5678"
            autocomplete="tel"
            data-testid="telefone-loja"
          /><span v-if="errors.telefoneLoja" :class="errorClass">{{
            errors.telefoneLoja
          }}</span></label
        >
      </UiCard>

      <UiCard class="space-y-4">
        <h2 class="font-[var(--font-display)] text-xl font-bold">Endereço da loja</h2>
        <label class="block text-sm font-semibold"
          >CEP<UiInput
            v-model="cep"
            v-bind="cepAttrs"
            mask="cep"
            class="mt-1"
            placeholder="00000-000"
            autocomplete="postal-code"
            data-testid="cep"
          /><span
            v-if="cepLookup.buscando.value"
            class="mt-1 block text-xs font-normal text-[var(--color-muted)]"
            >Buscando o endereço…</span
          ><span v-else-if="errors.cep" :class="errorClass">{{ errors.cep }}</span
          ><span
            v-else-if="cepLookup.erro.value"
            class="mt-1 block text-xs font-normal text-[var(--color-muted)]"
            >{{ cepLookup.erro.value }}</span
          ></label
        >
        <div class="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <label class="block text-sm font-semibold"
            >Rua<UiInput
              v-model="rua"
              v-bind="ruaAttrs"
              class="mt-1"
              autocomplete="address-line1"
              data-testid="rua"
            /><span v-if="errors.rua" :class="errorClass">{{ errors.rua }}</span></label
          >
          <label class="block text-sm font-semibold"
            >Número<UiInput
              v-model="numero"
              v-bind="numeroAttrs"
              class="mt-1"
              data-testid="numero"
            /><span v-if="errors.numero" :class="errorClass">{{ errors.numero }}</span></label
          >
        </div>
        <label class="block text-sm font-semibold"
          >Complemento <span class="font-normal text-[var(--color-muted)]">(opcional)</span
          ><UiInput
            v-model="complemento"
            v-bind="complementoAttrs"
            class="mt-1"
            placeholder="Sala, loja, bloco…"
            autocomplete="address-line2"
            data-testid="complemento"
          /><span v-if="errors.complemento" :class="errorClass">{{
            errors.complemento
          }}</span></label
        >
        <label class="block text-sm font-semibold"
          >Bairro<UiInput
            v-model="bairro"
            v-bind="bairroAttrs"
            class="mt-1"
            data-testid="bairro"
          /><span v-if="errors.bairro" :class="errorClass">{{ errors.bairro }}</span></label
        >
        <div class="grid grid-cols-[1fr_6rem] gap-4">
          <label class="block text-sm font-semibold"
            >Cidade<UiInput
              v-model="cidade"
              v-bind="cidadeAttrs"
              class="mt-1"
              data-testid="cidade"
            /><span v-if="errors.cidade" :class="errorClass">{{ errors.cidade }}</span></label
          >
          <label class="block text-sm font-semibold"
            >UF<UiInput
              :model-value="uf"
              v-bind="ufAttrs"
              class="mt-1 uppercase"
              placeholder="SP"
              autocapitalize="characters"
              data-testid="uf"
              @update:model-value="onUfInput"
            /><span v-if="errors.uf" :class="errorClass">{{ errors.uf }}</span></label
          >
        </div>
        <label class="block text-sm font-semibold"
          >Fuso horário da loja
          <select
            :value="fuso"
            class="mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-normal"
            data-testid="fuso"
            @change="onTimezoneChange"
          >
            <option v-for="option in BRAZIL_TIMEZONES" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <span class="mt-1 block font-normal text-[var(--color-muted)]"
            >Vale para o horário de funcionamento. Dá para trocar depois em Empresa.</span
          ><span v-if="errors.fuso" :class="errorClass">{{ errors.fuso }}</span></label
        >
      </UiCard>

      <UiCard>
        <fieldset :aria-describedby="errors.naBusca ? 'na-busca-erro' : undefined">
          <legend class="font-[var(--font-display)] text-xl font-bold">
            Mostrar a sua loja no Google?
          </legend>
          <p class="mt-1 text-sm text-[var(--color-muted)]">
            Ajuda quem busca o nome da loja a encontrar a sua página. Vão para o Google o nome, o
            tipo de comércio, a descrição, o endereço, o telefone, os horários, o Instagram e a
            logo, conforme você preencher. A loja também entra na lista da página inicial do
            {{ BRAND }}. Dá para mudar depois em Empresa.
          </p>
          <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <label
              v-for="option in [
                { value: 'sim', label: 'Sim, pode mostrar' },
                { value: 'nao', label: 'Não, só para quem tem o link' },
              ]"
              :key="option.value"
              class="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 text-sm font-semibold has-checked:border-[var(--color-primary)] has-checked:bg-[var(--color-secondary)]"
              ><input
                v-model="naBusca"
                type="radio"
                name="na-busca"
                :value="option.value"
                class="size-5 flex-none accent-[var(--color-primary)]"
                :data-testid="`na-busca-${option.value}`"
              />{{ option.label }}</label
            >
          </div>
          <p v-if="errors.naBusca" id="na-busca-erro" :class="errorClass">{{ errors.naBusca }}</p>
        </fieldset>
      </UiCard>

      <UiCard class="space-y-4">
        <div>
          <h2 class="font-[var(--font-display)] text-xl font-bold">Quem é o responsável</h2>
          <p class="mt-1 text-sm text-[var(--color-muted)]">
            Essa pessoa será a administradora da loja e entra no painel com o e-mail e a senha
            abaixo.
          </p>
        </div>
        <label class="block text-sm font-semibold"
          >Nome completo<UiInput
            v-model="nomeResponsavel"
            v-bind="nomeResponsavelAttrs"
            class="mt-1"
            autocomplete="name"
            data-testid="nome-responsavel"
          /><span v-if="errors.nomeResponsavel" :class="errorClass">{{
            errors.nomeResponsavel
          }}</span></label
        >
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block text-sm font-semibold"
            >CPF<UiInput
              v-model="cpf"
              v-bind="cpfAttrs"
              mask="cpf"
              class="mt-1"
              placeholder="000.000.000-00"
              autocomplete="off"
              data-testid="cpf"
            /><span v-if="errors.cpf" :class="errorClass">{{ errors.cpf }}</span></label
          >
          <label class="block text-sm font-semibold"
            >Celular<UiInput
              v-model="celular"
              v-bind="celularAttrs"
              mask="phone"
              type="tel"
              class="mt-1"
              placeholder="+55 (11) 91234-5678"
              autocomplete="tel"
              data-testid="celular"
            /><span v-if="errors.celular" :class="errorClass">{{ errors.celular }}</span></label
          >
        </div>
        <label class="block text-sm font-semibold"
          >E-mail<UiInput
            v-model="email"
            v-bind="emailAttrs"
            type="email"
            class="mt-1"
            placeholder="voce@suaempresa.com.br"
            autocomplete="email"
            data-testid="email"
          /><span v-if="errors.email" :class="errorClass">{{ errors.email }}</span></label
        >
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block text-sm font-semibold"
            >Senha<UiInput
              v-model="senha"
              v-bind="senhaAttrs"
              type="password"
              class="mt-1"
              autocomplete="new-password"
              data-testid="senha"
            /><span v-if="errors.senha" :class="errorClass">{{ errors.senha }}</span></label
          >
          <label class="block text-sm font-semibold"
            >Repita a senha<UiInput
              v-model="confirmarSenha"
              v-bind="confirmarSenhaAttrs"
              type="password"
              class="mt-1"
              autocomplete="new-password"
              data-testid="confirmar-senha"
            /><span v-if="errors.confirmarSenha" :class="errorClass">{{
              errors.confirmarSenha
            }}</span></label
          >
        </div>
        <PasswordRules :password="senha ?? ''" />
      </UiCard>

      <SuggestedSections v-if="sections" v-model="sections" />

      <UiCard>
        <label class="block text-sm font-semibold"
          >Cupom de indicação <span class="font-normal text-[var(--color-muted)]">(opcional)</span
          ><UiInput
            v-model="cupom"
            v-bind="cupomAttrs"
            class="mt-1 uppercase"
            placeholder="Ex.: ABCD2345"
            autocapitalize="characters"
            autocomplete="off"
            spellcheck="false"
            data-testid="cupom"
          /><span v-if="errors.cupom" :class="errorClass">{{ errors.cupom }}</span></label
        >
        <p class="mt-1 text-xs" role="status" data-testid="cupom-status">
          <span v-if="couponStatus === 'checking'" class="text-[var(--color-muted)]"
            >Conferindo o cupom…</span
          ><span
            v-else-if="couponStatus === 'valid'"
            class="font-semibold text-[var(--color-success)]"
            >Cupom válido: o seu primeiro mês do plano pago é grátis.</span
          ><span v-else-if="couponStatus === 'invalid'" class="text-[var(--color-danger)]"
            >Cupom não encontrado. Confira o código ou deixe em branco.</span
          ><span v-else class="text-[var(--color-muted)]"
            >Outra loja indicou a gente? Com o cupom dela, o seu primeiro mês é grátis.</span
          >
        </p>
      </UiCard>

      <UiCard class="space-y-4">
        <label class="flex items-start gap-3 text-sm" data-testid="termos-rotulo">
          <UiCheckbox
            v-model="aceitaTermos"
            aria-label="Aceito os termos de uso e a política de privacidade"
            data-testid="termos"
          />
          <span class="pt-2.5"
            >Li e aceito os
            <NuxtLink
              to="/termos"
              target="_blank"
              class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
              data-testid="link-termos"
              >Termos de Uso</NuxtLink
            >
            (versão {{ termsVersion }}) e a
            <NuxtLink
              to="/privacidade"
              target="_blank"
              class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
              data-testid="link-privacidade"
              >Política de Privacidade</NuxtLink
            >
            (versão {{ privacyVersion }}). Guardamos a data, o endereço de rede e as versões deste
            aceite como prova do consentimento.</span
          >
        </label>
        <p v-if="errors.aceitaTermos" :class="errorClass">{{ errors.aceitaTermos }}</p>
        <UiButton
          type="submit"
          size="lg"
          class="w-full"
          :disabled="pending"
          data-testid="criar-loja"
          >{{ pending ? 'Enviando…' : 'Continuar' }}</UiButton
        >
        <p class="text-center text-sm text-[var(--color-muted)]">
          Já tem uma conta?
          <NuxtLink
            to="/login"
            class="font-semibold text-[var(--color-primary)] underline underline-offset-2"
            >Entrar</NuxtLink
          >
        </p>
      </UiCard>
    </form>
  </div>
</template>
