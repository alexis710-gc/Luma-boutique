export const coverImage = (images?: { path: string; is_cover: boolean; sort_order: number }[] | null) => {
  if (!images?.length) return ''
  const image = [...images].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order)[0]
  const config = useRuntimeConfig()
  const url = (config.public.supabase as { url?: string }).url || ''
  return url ? `${url}/storage/v1/object/public/product-images/${image.path}` : ''
}
