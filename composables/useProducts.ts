import type { ProductWithRelations } from '~/types/database'

const PRODUCT_SELECT = '*, product_images(*), product_variants(*), categories(name, slug)'

export const useProducts = () => {
  const supabase = useSupabaseClient()
  const list = (categoryId?: string) => useAsyncData(`products-${categoryId || 'all'}`, async () => {
    let query = supabase.from('products').select(PRODUCT_SELECT).eq('is_active', true).order('created_at', { ascending: false })
    if (categoryId) query = query.eq('category_id', categoryId)
    const { data, error } = await query
    if (error) throw error
    return (data || []) as unknown as ProductWithRelations[]
  })
  const bySlug = (slug: string) => useAsyncData(`product-${slug}`, async () => {
    const { data, error } = await supabase.from('products').select(PRODUCT_SELECT).eq('slug', slug).eq('is_active', true).maybeSingle()
    if (error) throw error
    return data as unknown as ProductWithRelations | null
  })
  return { list, bySlug }
}
