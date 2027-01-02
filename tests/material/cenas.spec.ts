import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test, type Locator, type Page } from '@playwright/test'
import { abrir, chamar, semAbrirJanelas } from '../e2e/support'
import { comFotos, criarLoja } from './lojas'
import { entrarNoPainel, pedir, sairParaEntrega } from './passos'

/**
 * As cenas do vídeo, gravadas do app em uso: um JPEG por mudança de tela e o tempo de cada um. Quem
 * monta o vídeo é scripts/video-de-venda/montar.mjs.
 */
const SAIDA = process.env.CENAS_DIR ?? 'test-results/cenas'

async function gravar(page: Page, nome: string, passos: () => Promise<void>) {
  const pasta = join(SAIDA, nome)
  rmSync(pasta, { recursive: true, force: true })
  mkdirSync(pasta, { recursive: true })
  const cdp = await page.context().newCDPSession(page)
  const quadros: { arquivo: string; t: number }[] = []
  let inicio = 0
  cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
    const t = metadata.timestamp ?? 0
    inicio ||= t
    const arquivo = `${String(quadros.length).padStart(4, '0')}.jpg`
    writeFileSync(join(pasta, arquivo), Buffer.from(data, 'base64'))
    quadros.push({ arquivo, t: Number((t - inicio).toFixed(3)) })
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined)
  })
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 92,
    maxWidth: 780,
    maxHeight: 1520,
  })
  await passos()
  await page.waitForTimeout(400)
  await cdp.send('Page.stopScreencast')
  await cdp.detach()
  writeFileSync(join(pasta, 'quadros.json'), JSON.stringify(quadros))
}

/** Mostra onde o dedo encosta, e toca. */
async function tocar(page: Page, alvo: Locator) {
  await alvo.scrollIntoViewIfNeeded()
  const caixa = (await alvo.boundingBox())!
  const x = caixa.x + caixa.width / 2
  const y = caixa.y + caixa.height / 2
  await page.evaluate(
    ([cx, cy]) => {
      const dedo = document.createElement('div')
      dedo.style.cssText = `position:fixed;left:${cx! - 22}px;top:${cy! - 22}px;width:44px;height:44px;border-radius:50%;background:rgb(20 38 28/.35);border:2px solid #fff;z-index:99999;pointer-events:none`
      document.body.append(dedo)
      dedo.animate(
        [
          { transform: 'scale(1.5)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(.8)', opacity: 0 },
        ],
        { duration: 650 },
      )
      setTimeout(() => dedo.remove(), 640)
    },
    [x, y],
  )
  await page.waitForTimeout(300)
  await alvo.click()
}
const deslizar = (page: Page, ate: number, ms: number) =>
  page.evaluate(
    ([fim, duracao]) =>
      new Promise<void>((pronto) => {
        const de = window.scrollY
        const t0 = performance.now()
        const passo = (agora: number) => {
          const p = Math.min(1, (agora - t0) / duracao!)
          window.scrollTo(0, de + (fim! - de) * (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2))
          if (p < 1) requestAnimationFrame(passo)
          else pronto()
        }
        requestAnimationFrame(passo)
      }),
    [ate, ms],
  )

test('cenas do vídeo', async ({ page, request, browser }, info) => {
  await semAbrirJanelas(page)
  await comFotos(page)
  const loja = await criarLoja(request, 'padaria')
  const id = (nome: string) => loja.ids[nome]!

  await abrir(page, `/${loja.slug}`)
  await gravar(page, 'inicio', async () => {
    await page.waitForTimeout(700)
    await deslizar(page, 620, 2600)
    await page.waitForTimeout(300)
    await deslizar(page, 0, 1300)
  })

  await gravar(page, 'escolha', async () => {
    const busca = page.getByPlaceholder('O que você procura hoje?')
    await tocar(page, busca)
    await busca.pressSequentially('bolo', { delay: 110 })
    await busca.press('Enter')
    await page.waitForTimeout(900)
    await tocar(page, page.getByRole('button', { name: 'Ver detalhes de Bolo Caseiro de Cenoura' }))
    await page.waitForTimeout(700)
    const painel = page.getByRole('dialog')
    await tocar(page, painel.getByRole('button', { name: 'Aumentar quantidade' }))
    await page.waitForTimeout(300)
    await tocar(page, painel.getByRole('button', { name: /Adicionar ·/ }))
    await page.waitForTimeout(700)
  })

  await abrir(page, `/${loja.slug}/produto/${id('Pão Francês')}`)
  await page.getByRole('button', { name: /^Adicionar ·/ }).click()
  await abrir(page, `/${loja.slug}/carrinho`)
  await gravar(page, 'sacola', async () => {
    await page.waitForTimeout(500)
    await tocar(page, page.getByRole('link', { name: /^Continuar/ }))
    await page.waitForTimeout(500)
  })
  await page.getByLabel('Nome').fill('Marina')
  await page.getByLabel('Telefone').fill('62981112222')
  for (const [campo, valor] of [
    ['Rua / Avenida', 'Rua 1135'],
    ['Número', '210'],
    ['Bairro', 'Setor Marista'],
    ['Cidade', 'Goiânia'],
    ['UF', 'GO'],
  ])
    await page.getByLabel(campo!).fill(valor!)
  await page.getByText('Pix', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Revisar pedido' }).click()
  await gravar(page, 'envio', async () => {
    await page.waitForTimeout(400)
    await tocar(page, page.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
    await page.waitForURL(/\/pedido\//)
    await page.waitForTimeout(1800)
  })
  const mensagem = await page.evaluate(() =>
    new URL(
      (window as unknown as { __abertas: string[] }).__abertas[0] ?? 'https://x',
    ).searchParams.get('text'),
  )
  writeFileSync(join(SAIDA, 'mensagem.txt'), mensagem ?? '')

  const feito = await pedir(request, loja, 'Marina', [
    { produtoId: id('Pão Francês'), qtd: 2, preferenciaFalta: 'reembolsar' },
    { produtoId: id('Bolo Caseiro de Cenoura'), qtd: 1, preferenciaFalta: 'similar' },
    { produtoId: id('Pão de Queijo Assado'), qtd: 2, preferenciaFalta: 'similar' },
  ])
  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: feito.numero },
    loja.token,
  )
  const balcao = await (await browser.newContext(info.project.use)).newPage()
  await comFotos(balcao)
  await entrarNoPainel(balcao, loja)
  await abrir(balcao, `/admin/pedidos/${feito.id}`)
  await deslizar(balcao, 330, 10)
  await gravar(balcao, 'conferencia', async () => {
    await balcao.waitForTimeout(400)
    await tocar(balcao, balcao.getByRole('button', { name: 'Encontrado' }).first())
    await balcao.waitForTimeout(400)
    await balcao.waitForTimeout(500)
    await deslizar(balcao, 560, 900)
    await tocar(balcao, balcao.getByRole('button', { name: 'Faltou' }).nth(1))
    await balcao.waitForTimeout(1200)
  })

  const mover = await sairParaEntrega(request, loja, feito.id)
  await mover(0)
  await abrir(page, `/${loja.slug}/pedido/${feito.numero}?t=${feito.acompanhamentoToken}`)
  await page.getByText('Ver Carlos no mapa').click()
  await page.waitForTimeout(5000)
  await gravar(page, 'mapa', async () => {
    for (let i = 1; i <= 5; i++) {
      await mover(i)
      await page.waitForTimeout(1900)
    }
  })
})
