import type { Category } from '~/types/database'

export const useCategories = () => {
  const supabase = useSupabaseClient()
  return useAsyncData('categories-active', async () => {
    const { data, error } = await supabase.from('categories').select('*').eq('is_active', true).order('sort_order')
    if (error) throw error
    return data as Category[]
  })
}
