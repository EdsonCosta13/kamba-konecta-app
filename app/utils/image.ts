// A imagem de uma oportunidade, preparada no navegador antes de ir para a API: reduzida,
// convertida em WebP (ou JPEG, nos navegadores que não gravam WebP) e escrita em base64, num
// data URL (`data:image/webp;base64,…`) que segue no JSON de POST e PATCH /api/opportunities.
// Voltar a gravar a imagem também tira os metadados da fotografia (EXIF), como a localização GPS.

/** Os formatos que o seletor de ficheiros mostra. */
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

/** O máximo que a API aceita, já descodificada (2 MB). */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

/** Quantas imagens pode ter uma oportunidade (a galeria; a primeira é a capa). */
export const MAX_IMAGES = 5

/** O lado maior, em píxeis: chega para o cabeçalho do detalhe em ecrãs grandes. */
const MAX_SIDE = 1600

/** Um ficheiro maior do que isto nem se abre: gastaria demasiada memória no telemóvel. */
const MAX_SOURCE_BYTES = 25 * 1024 * 1024

export interface PreparedImage {
  /** `data:image/webp;base64,…`: o que se envia à API */
  dataUrl: string
  type: 'image/webp' | 'image/jpeg'
  /** Tamanho da imagem gravada (não do base64, que é 4/3 disto) */
  bytes: number
  width: number
  height: number
}

/** Um erro com uma mensagem para mostrar junto do campo. */
export class ImageError extends Error {}

type Source = { image: CanvasImageSource; width: number; height: number; close?: () => void }

async function decode(file: File): Promise<Source> {
  // createImageBitmap roda a fotografia conforme a orientação EXIF (telemóveis)
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { image: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() }
    } catch {
      // Alguns navegadores não aceitam as opções: tenta com um <img>
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return { image: img, width: img.naturalWidth, height: img.naturalHeight }
  } finally {
    URL.revokeObjectURL(url)
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ImageError('Não foi possível ler a imagem.'))
    reader.readAsDataURL(blob)
  })
}

/** Desenha `source` com o lado maior em `side` píxeis e grava-o com a melhor qualidade que cabe nos 2 MB. */
async function encode(source: Source, side: number) {
  const scale = Math.min(1, side / Math.max(source.width, source.height))
  const width = Math.max(1, Math.round(source.width * scale))
  const height = Math.max(1, Math.round(source.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new ImageError('Este navegador não consegue preparar a imagem.')

  let type: PreparedImage['type'] = 'image/webp'
  context.imageSmoothingQuality = 'high'
  context.drawImage(source.image, 0, 0, width, height)

  for (const quality of [0.85, 0.75, 0.65, 0.55]) {
    let blob = await toBlob(canvas, type, quality)
    // Sem WebP, o navegador devolve PNG: grava em JPEG, sobre branco (o JPEG não tem transparência)
    if (blob && blob.type !== type) {
      type = 'image/jpeg'
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, width, height)
      context.drawImage(source.image, 0, 0, width, height)
      blob = await toBlob(canvas, type, quality)
    }
    if (!blob) throw new ImageError('Não foi possível converter a imagem.')
    if (blob.size <= MAX_IMAGE_BYTES) return { blob, type, width, height }
  }
  return undefined
}

/**
 * Prepara a imagem escolhida para a API: reduzida a 1600 px no lado maior, em WebP, até 2 MB, e
 * convertida em base64. Lança ImageError com a mensagem para o utilizador.
 */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith('image/')) throw new ImageError('Escolhe uma imagem: JPEG, PNG ou WebP.')
  if (file.size > MAX_SOURCE_BYTES) throw new ImageError('A imagem é demasiado grande: escolhe uma com menos de 25 MB.')

  let source: Source
  try {
    source = await decode(file)
  } catch {
    throw new ImageError('Não foi possível abrir esta imagem. Experimenta uma em JPEG, PNG ou WebP.')
  }
  try {
    // Quase sempre cabe à primeira; se não, reduz mais
    for (const side of [MAX_SIDE, 1200, 900]) {
      const result = await encode(source, side)
      if (result) {
        return {
          dataUrl: await toDataUrl(result.blob),
          type: result.type,
          bytes: result.blob.size,
          width: result.width,
          height: result.height,
        }
      }
    }
    throw new ImageError('Não foi possível reduzir a imagem para menos de 2 MB.')
  } finally {
    source.close?.()
  }
}

/** "240 KB", "1,4 MB" */
export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toLocaleString('pt-AO', { maximumFractionDigits: 1 })} MB`
}
