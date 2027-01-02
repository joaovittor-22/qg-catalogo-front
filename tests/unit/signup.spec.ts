import { timezoneForUf } from '../../app/features/company/timezones'
import { describe, expect, it } from 'vitest'
import { formatCnpj, formatCpf } from '../../app/features/billing/utils/documents'
import {
  emptySignupForm,
  signupSchema,
  toSignupRequest,
  type SignupForm,
} from '../../app/features/signup/schemas'
import { isValidBrPhone, nationalPhone, slugify } from '../../app/features/signup/utils'

function valid(): SignupForm {
  return {
    cnpj: '11.222.333/0001-81',
    razaoSocial: '',
    nomeLoja: 'Padaria São João',
    slug: 'padaria-sao-joao',
    telefoneLoja: '+55 (11) 3333-4444',
    ramo: 'PADARIA',
    naBusca: 'sim',
    cep: '01310-100',
    rua: 'Avenida Paulista',
    numero: '1000',
    complemento: '',
    bairro: 'Bela Vista',
    cidade: 'São Paulo',
    uf: 'SP',
    nomeResponsavel: 'Maria da Silva',
    cpf: '529.982.247-25',
    celular: '+55 (11) 91234-5678',
    email: 'Maria@Padaria.com.br',
    senha: 'Senha-12345',
    confirmarSenha: 'Senha-12345',
    aceitaTermos: true,
    fuso: 'America/Sao_Paulo',
    cupom: '',
  }
}

function problems(form: SignupForm): Record<string, string> {
  const result = signupSchema.safeParse(form)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message]))
}

describe('slugify', () => {
  it('tira acentos, símbolos e espaços', () => {
    expect(slugify('Padaria São João')).toBe('padaria-sao-joao')
    expect(slugify('  Açaí & Cia!! ')).toBe('acai-cia')
    expect(slugify('---')).toBe('')
  })
  it('respeita o limite de 63 caracteres sem terminar em hífen', () => {
    const slug = slugify(`${'a'.repeat(62)} b`)
    expect(slug.length).toBeLessThanOrEqual(63)
    expect(slug.endsWith('-')).toBe(false)
  })
})

describe('máscaras de CPF e CNPJ', () => {
  it('formata CNPJ desde o primeiro dígito, sem confundir com CPF', () => {
    expect(formatCnpj('11')).toBe('11')
    expect(formatCnpj('112223')).toBe('11.222.3')
    expect(formatCnpj('11222333000181')).toBe('11.222.333/0001-81')
    expect(formatCnpj('11222333000181999')).toBe('11.222.333/0001-81')
  })
  it('formata CPF e corta no 11º dígito', () => {
    expect(formatCpf('52998224725999')).toBe('529.982.247-25')
  })
})

describe('telefone', () => {
  it('aceita fixo e celular com DDD, com ou sem +55', () => {
    expect(isValidBrPhone('+55 (11) 3333-4444')).toBe(true)
    expect(isValidBrPhone('(11) 91234-5678')).toBe(true)
    expect(isValidBrPhone('11912345678')).toBe(true)
  })
  it('recusa DDD inválido, celular sem 9 e número curto', () => {
    expect(isValidBrPhone('(00) 91234-5678')).toBe(false)
    expect(isValidBrPhone('(11) 81234-5678')).toBe(false)
    expect(isValidBrPhone('(11) 1234')).toBe(false)
  })
  it('manda só DDD e número para a API', () => {
    expect(nationalPhone('+55 (11) 91234-5678')).toBe('11912345678')
  })
})

describe('schema do cadastro', () => {
  it('aceita um cadastro completo', () => {
    expect(problems(valid())).toEqual({})
  })
  it('formulário vazio pede todos os campos obrigatórios', () => {
    const erros = problems(emptySignupForm())
    for (const campo of [
      'cnpj',
      'nomeLoja',
      'slug',
      'telefoneLoja',
      'cep',
      'rua',
      'numero',
      'bairro',
      'cidade',
      'uf',
      'nomeResponsavel',
      'cpf',
      'celular',
      'email',
      'senha',
      'confirmarSenha',
      'aceitaTermos',
    ])
      expect(erros, campo).toHaveProperty(campo)
    expect(erros).not.toHaveProperty('razaoSocial')
    expect(erros).not.toHaveProperty('complemento')
  })
  it.each([
    ['cnpj', '11.222.333/0001-80', 'CNPJ inválido'],
    ['cpf', '111.111.111-11', 'CPF inválido'],
    ['slug', 'login', 'reservado'],
    ['slug', '-ruim-', 'minúsculas'],
    ['cep', '0131', 'CEP'],
    ['uf', 'XX', 'estado'],
    ['email', 'maria@', 'e-mail'],
    ['senha', 'Aa1!aaa', '8 caracteres'],
    ['senha', 'senha-12345', 'maiúscula'],
    ['senha', 'Senha12345', 'símbolo'],
    ['nomeResponsavel', 'Maria', 'sobrenome'],
  ] as const)('recusa %s = %s', (campo, valor, trecho) => {
    const erros = problems({
      ...valid(),
      [campo]: valor,
      confirmarSenha: campo === 'senha' ? valor : 'Senha-12345',
    })
    expect(erros[campo]).toContain(trecho)
  })
  it('exige a mesma senha duas vezes e o aceite dos termos', () => {
    expect(problems({ ...valid(), confirmarSenha: 'outra-senha' }).confirmarSenha).toContain(
      'iguais',
    )
    expect(problems({ ...valid(), aceitaTermos: false }).aceitaTermos).toContain('termos')
  })
})

describe('corpo enviado à API', () => {
  it('limpa as máscaras, normaliza o e-mail e tira a confirmação de senha', () => {
    const body = toSignupRequest(valid(), { termosVersao: 3, privacidadeVersao: 2 })
    expect(body).toMatchObject({
      cnpj: '11222333000181',
      cpf: '52998224725',
      cep: '01310100',
      telefoneLoja: '1133334444',
      celular: '11912345678',
      email: 'maria@padaria.com.br',
      uf: 'SP',
      termosVersao: 3,
      privacidadeVersao: 2,
    })
    expect(body.razaoSocial).toBeUndefined()
    expect(body.complemento).toBeUndefined()
    expect(body).not.toHaveProperty('confirmarSenha')
  })
})

describe('cupom de indicação no cadastro', () => {
  const legal = { termosVersao: 3, privacidadeVersao: 2 }
  it('é opcional e, vazio, não vai para a API', () => {
    expect(problems(valid())).toEqual({})
    expect(toSignupRequest({ ...valid(), cupom: '  ' }, legal).cupom).toBeUndefined()
  })
  it('vai sem os espaços das pontas', () => {
    expect(toSignupRequest({ ...valid(), cupom: ' ABCD2345 ' }, legal).cupom).toBe('ABCD2345')
  })
})

describe('tipo de comércio e autorização do Google no cadastro', () => {
  const legal = { termosVersao: 3, privacidadeVersao: 2 }
  it('as duas respostas são obrigatórias e nenhuma vem marcada', () => {
    expect(emptySignupForm()).toMatchObject({ ramo: '', naBusca: '' })
    expect(problems({ ...valid(), ramo: '', naBusca: '' })).toEqual({
      ramo: 'Escolha o tipo de comércio.',
      naBusca: 'Escolha sim ou não.',
    })
  })
  it('vão para a API como ela espera', () => {
    expect(toSignupRequest(valid(), legal)).toMatchObject({ ramo: 'PADARIA', naBusca: true })
    expect(toSignupRequest({ ...valid(), naBusca: 'nao' }, legal).naBusca).toBe(false)
  })
})

describe('fuso horário da loja no cadastro', () => {
  it('nasce no horário de Brasília e vai para o corpo do cadastro', () => {
    expect(emptySignupForm().fuso).toBe('America/Sao_Paulo')
    expect(toSignupRequest(valid(), { termosVersao: 3, privacidadeVersao: 2 }).fuso).toBe(
      'America/Sao_Paulo',
    )
  })

  it('sugere o fuso pelo estado do endereço', () => {
    expect(timezoneForUf('am')).toBe('America/Manaus')
    expect(timezoneForUf('AC')).toBe('America/Rio_Branco')
    expect(timezoneForUf('GO')).toBe('America/Sao_Paulo')
    expect(timezoneForUf('')).toBe('America/Sao_Paulo')
  })
})
