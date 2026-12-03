<script setup lang="ts">
const props = withDefaults(defineProps<{ adminMode?: boolean; loggingOut?: boolean }>(), { adminMode: false, loggingOut: false })
const emit = defineEmits<{ 'admin-logout': [] }>()
const { data: categories } = useCategories()
const cart = useCartStore()
const cartOpen = useState('cart-drawer-open', () => false)
const menuOpen = ref(false)
const route = useRoute()
const activeTab = computed(() => route.path.startsWith('/admin') ? '' : route.path.startsWith('/favoritos') ? 'favorites' : route.path === '/' ? 'home' : 'collection')
const adminLinks = [
  { to: '/admin', label: 'Resumen', match: (path: string) => path === '/admin' },
  { to: '/admin/productos', label: 'Productos', match: (path: string) => path === '/admin/productos' || (/^\/admin\/productos\/[^/]+$/.test(path) && path !== '/admin/productos/nuevo') },
  { to: '/admin/productos/nuevo', label: 'Nueva prenda', match: (path: string) => path === '/admin/productos/nuevo' },
  { to: '/admin/categorias', label: 'Categorías', match: (path: string) => path === '/admin/categorias' },
  { to: '/admin/estadisticas', label: 'Estadísticas', match: (path: string) => path === '/admin/estadisticas' },
  { to: '/admin/ajustes', label: 'Ajustes', match: (path: string) => path === '/admin/ajustes' },
]

watch(() => route.fullPath, () => { menuOpen.value = false })
onMounted(() => window.addEventListener('keydown', closeOnEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape))
function closeOnEscape(event: KeyboardEvent) { if (event.key === 'Escape') menuOpen.value = false }
</script>

<template>
  <header class="sticky top-0 z-40 bg-boutique-pearl/95 shadow-[0_1px_0_rgba(60,81,65,.10)] backdrop-blur">
    <div class="bg-boutique-ink px-4 py-2 text-center text-[10px] uppercase tracking-[.18em] text-white/90 sm:text-[11px]">Atención personalizada · Pedidos por WhatsApp</div>
    <div class="page-wrap grid h-[74px] grid-cols-[1fr_auto_1fr] items-center gap-3 sm:h-[86px]">
      <button class="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-boutique-ink md:hidden" :aria-expanded="menuOpen" aria-label="Abrir menú" @click="menuOpen = true">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <nav class="hidden items-center gap-2 text-[13px] tracking-wide md:flex" aria-label="Navegación principal">
        <NuxtLink to="/" class="nav-tab" :class="activeTab === 'home' ? 'nav-tab-active' : ''" :aria-current="activeTab === 'home' ? 'page' : undefined">Inicio</NuxtLink>
        <NuxtLink to="/coleccion" class="nav-tab" :class="activeTab === 'collection' ? 'nav-tab-active' : ''" :aria-current="activeTab === 'collection' ? 'page' : undefined">Colección</NuxtLink>
        <NuxtLink to="/favoritos" class="nav-tab" :class="activeTab === 'favorites' ? 'nav-tab-active' : ''" :aria-current="activeTab === 'favorites' ? 'page' : undefined">Favoritos</NuxtLink>
        <details v-if="props.adminMode" class="admin-menu-dropdown relative">
          <summary class="nav-tab flex items-center gap-1" :class="route.path.startsWith('/admin') ? 'nav-tab-active' : ''">Administración <svg aria-hidden="true" viewBox="0 0 20 20" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m5 7.5 5 5 5-5" /></svg></summary>
          <div class="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-[#e8e4dc] bg-[#fffdf9] p-2 shadow-[0_12px_30px_rgba(53,75,59,.12)]">
            <NuxtLink v-for="item in adminLinks" :key="item.to" :to="item.to" class="admin-menu-item" :class="item.match(route.path) ? 'admin-menu-item-active' : ''">{{ item.label }}</NuxtLink>
            <button class="admin-menu-item mt-1 w-full border-t border-stone-100 text-left text-[#735c62] disabled:opacity-50" :disabled="props.loggingOut" @click="emit('admin-logout')">{{ props.loggingOut ? 'Cerrando…' : 'Cerrar sesión' }}</button>
          </div>
        </details>
      </nav>
      <NuxtLink to="/" class="brand-lockup justify-self-center" aria-label="LUMA Moda Femenina, inicio">
        <img src="/images/encabezado1.png" alt="LUMA Moda Femenina" width="3780" height="1890" class="header-brand-icon" />
      </NuxtLink>
      <div class="flex items-center justify-self-end gap-2 sm:gap-4">
        <button class="group relative flex h-10 items-center gap-2 rounded-full border border-stone-200 px-3 transition hover:border-boutique-sage-dark sm:px-4" aria-label="Abrir carrito" @click="cartOpen = true">
          <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 8h16l-1.3 12H5.3L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
          <span class="hidden text-[13px] sm:inline">Bolsa</span><Transition name="cart-count" mode="out-in"><span :key="cart.count" class="grid h-5 min-w-5 place-items-center rounded-full bg-boutique-blush px-1 text-[10px]">{{ cart.count }}</span></Transition>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <div v-if="menuOpen" class="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
      <button class="absolute inset-0 bg-boutique-ink/45 backdrop-blur-[2px]" aria-label="Cerrar menú" @click="menuOpen = false"></button>
      <aside class="absolute inset-y-0 left-0 flex w-[min(86vw,370px)] flex-col bg-boutique-pearl px-6 pb-7 pt-5 shadow-2xl">
        <div class="flex items-center justify-between border-b border-stone-200 pb-5"><NuxtLink to="/" class="brand-lockup" aria-label="LUMA Moda Femenina, inicio"><img src="/images/encabezado.png" alt="LUMA Moda Femenina" width="3780" height="1890" class="mobile-brand-wordmark" /></NuxtLink><button class="grid h-10 w-10 place-items-center rounded-full border border-stone-200 text-2xl leading-none" aria-label="Cerrar menú" @click="menuOpen = false">×</button></div>
        <nav class="flex-1 overflow-y-auto py-5" aria-label="Menú móvil">
          <p class="mb-3 text-[10px] uppercase tracking-[.22em] text-boutique-muted">Descubre</p>
          <NuxtLink to="/" class="mobile-menu-link">Inicio <span>↗</span></NuxtLink>
          <NuxtLink to="/coleccion" class="mobile-menu-link">Colección <span>↗</span></NuxtLink>
          <NuxtLink to="/favoritos" class="mobile-menu-link">Favoritos <span>↗</span></NuxtLink>
          <template v-if="props.adminMode">
            <p class="mb-3 mt-8 text-[10px] uppercase tracking-[.22em] text-boutique-muted">Administración</p>
            <NuxtLink v-for="item in adminLinks" :key="item.to" :to="item.to" class="mobile-menu-link" :class="item.match(route.path) ? 'text-boutique-rose' : ''">{{ item.label }} <span>↗</span></NuxtLink>
            <button class="mobile-menu-link w-full text-left text-[#735c62] disabled:opacity-50" :disabled="props.loggingOut" @click="menuOpen = false; emit('admin-logout')">{{ props.loggingOut ? 'Cerrando…' : 'Cerrar sesión' }} <span aria-hidden="true">↗</span></button>
          </template>
          <p class="mb-3 mt-8 text-[10px] uppercase tracking-[.22em] text-boutique-muted">Categorías</p>
          <NuxtLink v-for="category in categories || []" :key="category.id" :to="`/categoria/${category.slug}`" class="mobile-menu-link">{{ category.name }} <span>↗</span></NuxtLink>
          <p v-if="!categories?.length" class="py-2 text-sm text-boutique-muted">Pronto encontrarás aquí nuestras categorías.</p>
        </nav>
        <div class="border-t border-stone-200 pt-5"><p class="text-sm text-boutique-muted">¿Necesitas ayuda con una prenda?</p><button class="mt-3 w-full rounded-full bg-boutique-ink px-5 py-3 text-sm text-white" @click="menuOpen = false; cartOpen = true">Ver mi bolsa · {{ cart.count }}</button></div>
      </aside>
    </div>
  </Teleport>
</template>
