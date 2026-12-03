<script setup lang="ts">
const { data: settings } = useSettings()
const { data: categories } = useCategories()
const cart = useCartStore()
const cartOpen = useState('cart-drawer-open', () => false)
const menuOpen = ref(false)
const config = useRuntimeConfig()
const route = useRoute()
const storeName = computed(() => settings.value?.store_name || config.public.storeName)
const activeTab = computed(() => route.path.startsWith('/favoritos') ? 'favorites' : route.path === '/' ? 'home' : 'collection')

watch(() => route.fullPath, () => { menuOpen.value = false })
onMounted(() => window.addEventListener('keydown', closeOnEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape))
function closeOnEscape(event: KeyboardEvent) { if (event.key === 'Escape') menuOpen.value = false }
</script>

<template>
  <header class="sticky top-0 z-40 bg-[#fffdfb]/95 shadow-[0_1px_0_rgba(54,42,37,.08)] backdrop-blur">
    <div class="bg-boutique-ink px-4 py-2 text-center text-[10px] uppercase tracking-[.18em] text-white/90 sm:text-[11px]">Atención personalizada · Pedidos por WhatsApp</div>
    <div class="page-wrap grid h-[74px] grid-cols-[1fr_auto_1fr] items-center gap-3 sm:h-[86px]">
      <button class="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-boutique-ink md:hidden" :aria-expanded="menuOpen" aria-label="Abrir menú" @click="menuOpen = true">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <nav class="hidden items-center gap-2 text-[13px] tracking-wide md:flex" aria-label="Navegación principal">
        <NuxtLink to="/" class="nav-tab" :class="activeTab === 'home' ? 'nav-tab-active' : ''" :aria-current="activeTab === 'home' ? 'page' : undefined">Inicio</NuxtLink>
        <NuxtLink to="/coleccion" class="nav-tab" :class="activeTab === 'collection' ? 'nav-tab-active' : ''" :aria-current="activeTab === 'collection' ? 'page' : undefined">Colección</NuxtLink>
        <NuxtLink to="/favoritos" class="nav-tab" :class="activeTab === 'favorites' ? 'nav-tab-active' : ''" :aria-current="activeTab === 'favorites' ? 'page' : undefined">Favoritos</NuxtLink>
      </nav>
      <NuxtLink to="/" class="justify-self-center text-center">
        <span class="block font-display text-[21px] leading-none tracking-[.08em] sm:text-[27px]">{{ storeName }}</span>
        <span class="mt-1 hidden text-[9px] uppercase tracking-[.3em] text-boutique-muted sm:block">Boutique · El Salvador</span>
      </NuxtLink>
      <div class="flex items-center justify-self-end gap-2 sm:gap-4">
        <button class="group relative flex h-10 items-center gap-2 rounded-full border border-stone-200 px-3 transition hover:border-boutique-rose sm:px-4" aria-label="Abrir carrito" @click="cartOpen = true">
          <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 8h16l-1.3 12H5.3L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
          <span class="hidden text-[13px] sm:inline">Bolsa</span><span class="grid h-5 min-w-5 place-items-center rounded-full bg-boutique-blush px-1 text-[10px]">{{ cart.count }}</span>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <div v-if="menuOpen" class="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
      <button class="absolute inset-0 bg-boutique-ink/45 backdrop-blur-[2px]" aria-label="Cerrar menú" @click="menuOpen = false"></button>
      <aside class="absolute inset-y-0 left-0 flex w-[min(86vw,370px)] flex-col bg-[#fffdfb] px-6 pb-7 pt-5 shadow-2xl">
        <div class="flex items-center justify-between border-b border-stone-200 pb-5"><NuxtLink to="/" class="font-display text-2xl tracking-wide">{{ storeName }}</NuxtLink><button class="grid h-10 w-10 place-items-center rounded-full border border-stone-200 text-2xl leading-none" aria-label="Cerrar menú" @click="menuOpen = false">×</button></div>
        <nav class="flex-1 overflow-y-auto py-5" aria-label="Menú móvil">
          <p class="mb-3 text-[10px] uppercase tracking-[.22em] text-boutique-muted">Descubre</p>
          <NuxtLink to="/" class="mobile-menu-link">Inicio <span>↗</span></NuxtLink>
          <NuxtLink to="/coleccion" class="mobile-menu-link">Colección <span>↗</span></NuxtLink>
          <NuxtLink to="/favoritos" class="mobile-menu-link">Favoritos <span>↗</span></NuxtLink>
          <p class="mb-3 mt-8 text-[10px] uppercase tracking-[.22em] text-boutique-muted">Categorías</p>
          <NuxtLink v-for="category in categories || []" :key="category.id" :to="`/categoria/${category.slug}`" class="mobile-menu-link">{{ category.name }} <span>↗</span></NuxtLink>
          <p v-if="!categories?.length" class="py-2 text-sm text-boutique-muted">Pronto encontrarás aquí nuestras categorías.</p>
        </nav>
        <div class="border-t border-stone-200 pt-5"><p class="text-sm text-boutique-muted">¿Necesitas ayuda con una prenda?</p><button class="mt-3 w-full rounded-full bg-boutique-ink px-5 py-3 text-sm text-white" @click="menuOpen = false; cartOpen = true">Ver mi bolsa · {{ cart.count }}</button></div>
      </aside>
    </div>
  </Teleport>
</template>
