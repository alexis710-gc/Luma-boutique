const supabaseUrl = process.env.SUPABASE_URL || process.env.NUXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_KEY || process.env.NUXT_PUBLIC_SUPABASE_KEY || ''
const hasSupabaseCredentials = /^https:\/\//.test(supabaseUrl)
  && Boolean(supabaseKey)
  && !supabaseUrl.includes('YOUR_PROJECT')
  && !supabaseKey.includes('YOUR_')

export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  app: { pageTransition: { name: 'page', mode: 'out-in' }, head: { link: [
    { rel: 'icon', type: 'image/png', href: '/images/logo-icono.png' },
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:wght@400;500;600;700&display=swap' },
  ] } },
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt', ...(hasSupabaseCredentials ? ['@nuxtjs/supabase'] : [])],
  components: [{ path: '~/components', pathPrefix: false }],
  css: ['~/assets/css/main.css'],
  runtimeConfig: { public: { storeName: 'LUMA', supabaseConfigured: hasSupabaseCredentials } },
  supabase: { redirect: false, url: supabaseUrl, key: supabaseKey, types: false },
  routeRules: { '/': { swr: 60 }, '/categoria/**': { swr: 60 }, '/producto/**': { swr: 60 }, '/carrito': { ssr: false } },
  typescript: { strict: true, typeCheck: false },
})
