<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const client = useSupabaseClient() as any
const { data: products, pending, error, refresh } = await useAsyncData('admin-products', async () => {
  const { data, error } = await client.from('products').select('*, product_images(*), product_variants(*), categories(name, slug)').order('created_at', { ascending: false })
  if (error) throw error
  return (data || []) as any[]
})
useSeoMeta({ title: 'Productos | Panel de tienda' })
</script>

<template><section><div class="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p class="eyebrow">Tu inventario</p><h1 class="mt-2 font-display text-3xl sm:text-4xl">Productos</h1><p class="mt-2 text-sm text-boutique-muted">Administra las prendas que aparecen en la tienda.</p></div><NuxtLink to="/admin/productos/nuevo" class="rounded-full bg-boutique-ink px-5 py-3 text-sm text-white">+ Nueva prenda</NuxtLink></div><p v-if="error" class="mb-5 rounded bg-red-50 p-4 text-sm text-red-800">No pudimos cargar los productos. Revisa los permisos de administrador en Supabase.</p><div v-if="pending" class="h-48 animate-pulse rounded bg-white"></div><ProductTable v-else :products="products || []" /><button class="mt-4 text-xs underline" @click="refresh()">Actualizar lista</button></section></template>
