import { z } from '~/utils/zod'
import type { components } from '../../../shared/api/generated/schema'
import { PASSWORD_MESSAGE, isStrongPassword } from '~/utils/password'
import { onlyDigits } from '~/utils/phone'
import { isBusinessType } from '../company/business-type'
import { DEFAULT_TIMEZONE } from '../company/timezones'
import { isValidCnpj, isValidCpf } from '../billing/utils/documents'
import {
  RESERVED_SLUGS,
  SLUG_PATTERN,
  UFS,
  isValidBrPhone,
  isValidCep,
  nationalPhone,
} from './utils'

type SignupRequest = components['schemas']['CadastroRequest']

const required = (message: string, max = 160) =>
  z.string().trim().min(1, message).max(max, `Use até ${max} caracteres.`)

export const signupSchema = z
  .object({
    // A loja
    cnpj: z.string().refine(isValidCnpj, 'CNPJ inválido. Confira os 14 dígitos.'),
    razaoSocial: z.string().trim().max(160, 'Use até 160 caracteres.'),
    nomeLoja: required('Informe o nome da loja.'),
    slug: z
      .string()
      .trim()
      .refine(
        (v) => SLUG_PATTERN.test(v),
        'Use de 3 a 63 letras minúsculas, números e hífens, sem começar nem terminar com hífen.',
      )
      .refine((v) => !RESERVED_SLUGS.includes(v), 'Este endereço é reservado. Escolha outro.'),
    telefoneLoja: z.string().refine(isValidBrPhone, 'Informe um telefone com DDD.'),
    ramo: z.string().refine((v): boolean => isBusinessType(v), 'Escolha o tipo de comércio.'),
    // Escolha explícita, sem resposta marcada de antemão: o endereço da loja vai para o Google.
    naBusca: z.string().refine((v): boolean => v === 'sim' || v === 'nao', 'Escolha sim ou não.'),
    // O endereço da loja
    cep: z.string().refine(isValidCep, 'Informe o CEP com 8 dígitos.'),
    rua: required('Informe a rua.', 200),
    numero: required('Informe o número.', 20),
    complemento: z.string().trim().max(120, 'Use até 120 caracteres.'),
    bairro: required('Informe o bairro.', 120),
    cidade: required('Informe a cidade.', 120),
    uf: z
      .string()
      .trim()
      .toUpperCase()
      .refine((v) => (UFS as readonly string[]).includes(v), 'Informe a sigla do estado.'),
    // A pessoa responsável
    nomeResponsavel: z
      .string()
      .trim()
      .min(1, 'Informe o nome completo.')
      .max(160, 'Use até 160 caracteres.')
      .refine((v) => v.split(/\s+/).length >= 2, 'Informe nome e sobrenome.'),
    cpf: z.string().refine(isValidCpf, 'CPF inválido. Confira os 11 dígitos.'),
    celular: z.string().refine(isValidBrPhone, 'Informe um celular com DDD.'),
    email: z.string().trim().min(1, 'Informe o e-mail.').email('Informe um e-mail válido.'),
    senha: z.string().refine(isStrongPassword, PASSWORD_MESSAGE),
    confirmarSenha: z.string().min(1, 'Repita a senha.'),
    aceitaTermos: z.boolean().refine((v) => v, 'É preciso aceitar os termos para continuar.'),
    // Fuso do horário de funcionamento; a API recusa um que não exista.
    fuso: z.string().trim().min(1, 'Escolha o fuso horário da loja.'),
    // Cupom de indicação de outra loja; a API diz se vale.
    cupom: z.string().trim().max(20, 'Use até 20 caracteres.'),
  })
  .refine((form) => form.senha === form.confirmarSenha, {
    path: ['confirmarSenha'],
    message: 'As senhas não são iguais.',
  })
export type SignupForm = z.infer<typeof signupSchema>

export function emptySignupForm(): SignupForm {
  return {
    cnpj: '',
    razaoSocial: '',
    nomeLoja: '',
    slug: '',
    telefoneLoja: '',
    ramo: '',
    naBusca: '',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    uf: '',
    nomeResponsavel: '',
    cpf: '',
    celular: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    aceitaTermos: false,
    fuso: DEFAULT_TIMEZONE,
    cupom: '',
  }
}

/** O corpo que a API espera: documentos e telefones só com dígitos, sem a confirmação de senha. */
export function toSignupRequest(
  form: SignupForm,
  legal: { termosVersao: number; privacidadeVersao: number },
  secoes?: SignupRequest['secoes'],
  origem?: SignupRequest['origem'],
): SignupRequest {
  return {
    nomeLoja: form.nomeLoja.trim(),
    razaoSocial: form.razaoSocial.trim() || undefined,
    cnpj: onlyDigits(form.cnpj),
    slug: form.slug.trim(),
    telefoneLoja: nationalPhone(form.telefoneLoja),
    ramo: isBusinessType(form.ramo) ? form.ramo : undefined,
    naBusca: form.naBusca === 'sim',
    cep: onlyDigits(form.cep),
    rua: form.rua.trim(),
    numero: form.numero.trim(),
    complemento: form.complemento.trim() || undefined,
    bairro: form.bairro.trim(),
    cidade: form.cidade.trim(),
    uf: form.uf.trim().toUpperCase(),
    nomeResponsavel: form.nomeResponsavel.trim(),
    cpf: onlyDigits(form.cpf),
    email: form.email.trim().toLowerCase(),
    celular: nationalPhone(form.celular),
    senha: form.senha,
    aceitaTermos: form.aceitaTermos,
    termosVersao: legal.termosVersao,
    privacidadeVersao: legal.privacidadeVersao,
    fuso: form.fuso || DEFAULT_TIMEZONE,
    secoes,
    cupom: form.cupom.trim() || undefined,
    origem,
  }
}
