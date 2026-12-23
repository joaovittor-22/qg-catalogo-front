export interface ImageTarget {
  width: number
  height: number
  /** `cover` corta as sobras; `contain` mostra a imagem inteira sobre branco. */
  fit: 'cover' | 'contain'
}

/** Onde desenhar a imagem na tela de destino, centralizada. */
export function placeImage(source: { width: number; height: number }, target: ImageTarget) {
  const ratios = [target.width / source.width, target.height / source.height]
  const scale = target.fit === 'cover' ? Math.max(...ratios) : Math.min(...ratios)
  const width = Math.round(source.width * scale)
  const height = Math.round(source.height * scale)
  return {
    x: Math.round((target.width - width) / 2),
    y: Math.round((target.height - height) / 2),
    width,
    height,
  }
}

/** O servidor recusa envio acima de 1 MB. */
const MAX_BYTES = 900_000

/**
 * Deixa a imagem na medida do lugar onde aparece e a regrava em JPEG. Isso também tira os dados
 * escondidos da foto (localização, aparelho). Lança erro se o arquivo não for uma imagem.
 */
export async function prepareImage(file: File, target: ImageTarget): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = target.width
  canvas.height = target.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('canvas indisponível')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, target.width, target.height)
  context.imageSmoothingQuality = 'high'
  const { x, y, width, height } = placeImage(bitmap, target)
  context.drawImage(bitmap, x, y, width, height)
  bitmap.close()
  for (const quality of [0.86, 0.75, 0.6, 0.45]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    )
    if (blob && blob.size <= MAX_BYTES) return blob
  }
  throw new Error('imagem grande demais')
}
