import type { APIRequestContext, Page } from '@playwright/test'
import { abrir, chamar, concluirCodigo, SENHA } from '../e2e/support'
import type { LojaNoAr } from './lojas'

export async function entrarNoPainel(page: Page, loja: LojaNoAr) {
  await abrir(page, '/login')
  await page.getByLabel('E-mail').fill(loja.email)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await concluirCodigo(page, loja.email)
  await page.waitForURL(/\/admin/)
}

export async function pedir(
  api: APIRequestContext,
  loja: LojaNoAr,
  nome: string,
  itens: Record<string, unknown>[],
) {
  const { token } = await chamar<{ token: string }>(api, 'POST', `/api/public/${loja.slug}/sessao`)
  return chamar<{ id: number; numero: string; acompanhamentoToken: string; whatsappUrl: string }>(
    api,
    'POST',
    `/api/public/${loja.slug}/pedidos`,
    {
      cliente: { nome, telefone: '62981112222' },
      tipo: 'entrega',
      endereco: {
        rua: 'Rua 1135',
        numero: '210',
        bairro: 'Setor Marista',
        cidade: 'Goiânia',
        uf: 'GO',
        latitude: -16.699776,
        longitude: -49.258056,
      },
      formaPagamento: 'pix',
      itens,
    },
    token,
  )
}

/** Um entregador pega o pedido; a função devolvida o leva até o ponto `passo` do caminho. */
export async function sairParaEntrega(api: APIRequestContext, loja: LojaNoAr, pedidoId: number) {
  await chamar(
    api,
    'POST',
    '/api/admin/entregadores',
    { nome: 'Carlos', username: 'carlos', senha: 'Segredo-123', ativo: true },
    loja.token,
  )
  const termos = await chamar<{ versao: number }>(api, 'GET', '/api/legal/entregador')
  const { token } = await chamar<{ token: string }>(api, 'POST', '/api/entregador/auth/login', {
    empresa: loja.slug,
    identificador: 'carlos',
    senha: 'Segredo-123',
    termosVersao: termos.versao,
  })
  await chamar(
    api,
    'PATCH',
    `/api/admin/pedidos/${pedidoId}/status`,
    { status: 'em_separacao' },
    loja.token,
  )
  const corrida = await chamar<{ id: number }>(
    api,
    'POST',
    `/api/entregador/fila/${pedidoId}/iniciar-rota`,
    undefined,
    token,
  )
  return (passo: number) =>
    chamar(
      api,
      'POST',
      `/api/entregador/entregas/${corrida.id}/posicoes`,
      {
        posicoes: [
          {
            latitude: -16.704 + passo * 0.0007,
            longitude: -49.27 + passo * 0.002,
            precisaoM: 6,
            velocidadeMs: 8,
            registradaEm: new Date().toISOString(),
          },
        ],
      },
      token,
    )
}
