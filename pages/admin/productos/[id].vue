<script setup lang="ts">
import type { ProductWithRelations } from '~/types/database'
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const client = useSupabaseClient() as any
const id = String(route.params.id)
const { data: product, pending, error } = await useAsyncData(`admin-product-${id}`, async () => {
  const { data, error } = await client.from('products').select('*, product_images(*), product_variants(*), categories(name, slug)').eq('id', id).maybeSingle()
  if (error) throw error
  return data as ProductWithRelations | null
})
useSeoMeta({ title: 'Editar prenda | Panel de tienda' })
</script>

<template><section><NuxtLink to="/admin/productos" class="text-xs text-boutique-muted">← Productos</NuxtLink><div v-if="pending" class="my-8 h-64 animate-pulse rounded bg-white"></div><div v-else-if="error || !product" class="my-6 rounded bg-white p-6 text-sm text-boutique-muted">No encontramos esta prenda.</div><template v-else><div class="my-6"><p class="eyebrow">Editar publicación</p><h1 class="mt-2 font-display text-3xl">{{ product.name }}</h1></div><ProductForm :product="product" /></template></section></template>
