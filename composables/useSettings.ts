import type { SiteSettings } from '~/types/database'

export const useSettings = () => {
  const supabase = useSupabaseClient()
  return useAsyncData('site-settings', async () => {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
    if (error) throw error
    return data as SiteSettings | null
  })
}
