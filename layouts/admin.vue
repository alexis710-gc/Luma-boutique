<script setup lang="ts">
const client = useSupabaseClient()
const route = useRoute()
const loggingOut = ref(false)
const logout = async () => {
  loggingOut.value = true
  await client.auth.signOut()
  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="min-h-screen bg-[#f5f4ed] text-boutique-ink md:grid md:grid-cols-[250px_minmax(0,1fr)]">
    <aside class="border-b border-stone-200 bg-white p-5 md:min-h-screen md:border-b-0 md:border-r md:p-6">
      <NuxtLink to="/admin" class="block font-display text-2xl">Panel de tienda</NuxtLink><p class="mt-1 text-[10px] uppercase tracking-[.18em] text-boutique-muted">Administración</p>
      <nav class="mt-7 flex gap-2 overflow-x-auto md:flex-col" aria-label="Navegación de administración">
        <NuxtLink to="/admin" class="admin-nav-link" :class="route.path === '/admin' ? 'admin-nav-active' : ''">Resumen</NuxtLink>
        <NuxtLink to="/admin/productos" class="admin-nav-link" :class="route.path.startsWith('/admin/productos') ? 'admin-nav-active' : ''">Productos</NuxtLink>
        <NuxtLink to="/admin/categorias" class="admin-nav-link" :class="route.path === '/admin/categorias' ? 'admin-nav-active' : ''">Categorías</NuxtLink>
        <NuxtLink to="/admin/estadisticas" class="admin-nav-link" :class="route.path === '/admin/estadisticas' ? 'admin-nav-active' : ''">Estadísticas</NuxtLink>
        <NuxtLink to="/admin/ajustes" class="admin-nav-link" :class="route.path === '/admin/ajustes' ? 'admin-nav-active' : ''">Ajustes</NuxtLink>
      </nav>
      <div class="mt-7 border-t border-stone-200 pt-5"><NuxtLink to="/" class="block text-sm text-boutique-muted hover:text-boutique-ink">← Ver tienda</NuxtLink><button class="mt-4 text-sm text-boutique-muted hover:text-boutique-ink" :disabled="loggingOut" @click="logout">{{ loggingOut ? 'Cerrando…' : 'Cerrar sesión' }}</button></div>
    </aside>
    <div class="min-w-0"><header class="hidden h-16 items-center justify-end border-b border-stone-200 bg-white px-8 md:flex"><NuxtLink to="/" class="text-xs text-boutique-muted hover:text-boutique-ink">Abrir tienda ↗</NuxtLink></header><main class="p-4 sm:p-7 lg:p-10"><slot /></main></div>
    <ToastNotice />
  </div>
</template>
