import { photoVariant, type PhotoSize } from '~/utils/photo'

/** Devolve o endereço da versão da foto que cabe onde ela aparece. */
export function usePhoto() {
  const origin = useRuntimeConfig().public.imagesOrigin
  return (url: string | undefined, size: PhotoSize) => photoVariant(url, size, origin)
}
