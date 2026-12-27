/**
 * Monta o vídeo da página de vendas: palco.html quadro a quadro, a narração e a legenda.
 *
 *   CENAS_DIR=... PRINTS_DIR=... VOZ_DIR=... node scripts/video-de-venda/montar.mjs [so-quadros 1,5.5]
 *
 * CENAS_DIR e PRINTS_DIR vêm de playwright.material.config.ts. VOZ_DIR tem 0.mp3 a 7.mp3, uma por
 * linha de falas.json, feitas com uma voz de licença livre para uso comercial.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const FPS = 25
const PAUSA = 0.5
/** Tempo a mais depois da fala: o endereço da loja aberto na tela. */
const FOLGA = { 2: 1.1 }
const { CENAS_DIR, PRINTS_DIR, VOZ_DIR } = process.env
const SAIDA = process.env.SAIDA_DIR ?? resolve(import.meta.dirname, '../../public/video')
const TRABALHO = resolve(import.meta.dirname, '../../test-results/video')
const falas = JSON.parse(readFileSync(join(import.meta.dirname, 'falas.json'), 'utf8'))
const url = (caminho) => pathToFileURL(resolve(caminho)).href

const duracoes = falas.map((_, i) =>
  Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      join(VOZ_DIR, `${i}.mp3`),
    ]),
  ),
)
// A cena troca um pouco antes da fala, que começa 0,3 s depois da primeira imagem.
const vozes = []
let t = 0.3
duracoes.forEach((d, i) => {
  vozes.push(t)
  t += d + PAUSA + (FOLGA[i] ?? 0)
})
const inicios = vozes.map((v, i) => (i ? v - 0.2 : 0))
const total = t + 1.4

const cenas = Object.fromEntries(
  ['inicio', 'escolha', 'envio', 'conferencia', 'mapa'].map((nome) => [
    nome,
    {
      pasta: url(join(CENAS_DIR, nome)),
      quadros: JSON.parse(readFileSync(join(CENAS_DIR, nome, 'quadros.json'), 'utf8')),
    },
  ]),
)
const roteiro = { inicios, total, cenas, prints: url(PRINTS_DIR) }

const navegador = await chromium.launch()
async function palco() {
  const page = await navegador.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.goto(url(join(import.meta.dirname, 'palco.html')))
  await page.evaluate((r) => window.preparar(r), roteiro)
  return async (instante, arquivo) => {
    await page.evaluate((v) => window.render(v), instante)
    await page.screenshot({ path: arquivo, type: 'jpeg', quality: 95 })
  }
}

mkdirSync(TRABALHO, { recursive: true })
if (process.argv[2] === 'so-quadros') {
  const fotografar = await palco()
  for (const v of process.argv[3].split(','))
    await fotografar(Number(v), join(TRABALHO, `amostra-${v}.jpg`))
  console.log(TRABALHO, inicios.map((v) => v.toFixed(1)).join(' '), 'total', total.toFixed(1))
  await navegador.close()
  process.exit(0)
}

const quadros = Math.round(total * FPS)
rmSync(join(TRABALHO, 'q'), { recursive: true, force: true })
mkdirSync(join(TRABALHO, 'q'))
await Promise.all(
  Array.from({ length: 4 }, async (_, k) => {
    const fotografar = await palco()
    for (let i = k; i < quadros; i += 4)
      await fotografar(i / FPS, join(TRABALHO, 'q', `${String(i).padStart(5, '0')}.jpg`))
  }),
)
mkdirSync(SAIDA, { recursive: true })
await (
  await palco()
)(inicios[1] + 4.6, join(TRABALHO, 'capa.jpg'))
await navegador.close()

const entradas = falas.flatMap((_, i) => ['-i', join(VOZ_DIR, `${i}.mp3`)])
const atrasos = vozes
  .map((v, i) => `[${i + 1}]adelay=${Math.round(v * 1000)}:all=1[a${i}]`)
  .join(';')
const mistura = `${atrasos};${vozes.map((_, i) => `[a${i}]`).join('')}amix=inputs=${vozes.length}:normalize=0,apad[som]`
execFileSync(
  'ffmpeg',
  // prettier-ignore
  ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', join(TRABALHO, 'q', '%05d.jpg'), ...entradas,
    '-filter_complex', mistura, '-map', '0:v', '-map', '[som]', '-t', total.toFixed(2),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-vf', 'scale=out_range=tv', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-ac', '1',
    '-movflags', '+faststart', join(SAIDA, 'mesa.mp4')],
  { stdio: 'inherit' },
)
execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-i',
  join(TRABALHO, 'capa.jpg'),
  '-vf',
  'scale=1280:-1',
  '-quality',
  '80',
  join(SAIDA, 'capa.webp'),
])

const relogio = (v) => new Date(v * 1000).toISOString().slice(11, 23)
const blocos = falas.map(
  (fala, i) => `${relogio(vozes[i])} --> ${relogio(vozes[i] + duracoes[i] + 0.2)}\n${fala}`,
)
writeFileSync(join(SAIDA, 'mesa.vtt'), `WEBVTT\n\n${blocos.join('\n\n')}\n`)
console.log(`${total.toFixed(1)} s, ${quadros} quadros`)
