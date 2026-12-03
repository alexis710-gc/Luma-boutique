<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const client = useSupabaseClient() as any
const { data: summary, error } = await useAsyncData('admin-dashboard-summary', async () => {
  const from = new Date(); from.setDate(from.getDate() - 30)
  const since = from.toISOString()
  const [products, views, clicks, sales, items] = await Promise.all([
    client.from('products').select('id', { count: 'exact', head: true }),
    client.from('product_views').select('id', { count: 'exact', head: true }).gte('created_at', since),
    client.from('whatsapp_clicks').select('id', { count: 'exact', head: true }).gte('created_at', since),
    client.from('sales').select('id', { count: 'exact', head: true }).gte('sold_at', since),
    client.from('sale_items').select('quantity, unit_price'),
  ])
  const failure = products.error || views.error || clicks.error || sales.error || items.error
  if (failure) throw failure
  return { products: products.count || 0, views: views.count || 0, clicks: clicks.count || 0, sales: sales.count || 0, revenue: (items.data || []).reduce((sum: number, item: any) => sum + Number(item.quantity) * Number(item.unit_price), 0) }
})
useSeoMeta({ title: 'Resumen | Panel de tienda' })
</script>

<template><section><p class="eyebrow">Hola, bienvenida</p><h1 class="mt-2 font-display text-3xl sm:text-4xl">Resumen de tu tienda</h1><p class="mt-2 text-sm text-boutique-muted">Una mirada rápida a los últimos 30 días.</p><p v-if="error" class="mt-5 rounded bg-amber-50 p-4 text-sm text-amber-900">Para ver estas métricas, ejecuta la migración <code>supabase/migrations/20261202_admin_metrics.sql</code> en Supabase.</p><div class="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><article v-for="card in [{ label: 'Productos', value: summary?.products ?? '—', note: 'en el inventario' }, { label: 'Vistas', value: summary?.views ?? '—', note: 'vistas de producto' }, { label: 'Interés', value: summary?.clicks ?? '—', note: 'clics a WhatsApp' }, { label: 'Ventas confirmadas', value: summary?.sales ?? '—', note: 'registradas manualmente' }]" :key="card.label" class="admin-card"><p class="text-xs uppercase tracking-[.14em] text-boutique-muted">{{ card.label }}</p><p class="mt-3 font-display text-3xl">{{ card.value }}</p><p class="mt-1 text-xs text-boutique-muted">{{ card.note }}</p></article></div><article class="admin-card mt-5 flex flex-wrap items-center justify-between gap-4"><div><p class="text-xs uppercase tracking-[.14em] text-boutique-muted">Venta acumulada registrada</p><p class="mt-2 font-display text-2xl">{{ formatPrice(summary?.revenue || 0) }}</p></div><p class="max-w-md text-xs leading-5 text-boutique-muted">Los pedidos de WhatsApp no son ventas confirmadas. Registra cada venta cerrada desde Estadísticas para reflejarla aquí.</p></article><div class="mt-7 grid gap-4 sm:grid-cols-2"><NuxtLink to="/admin/productos/nuevo" class="rounded bg-boutique-ink p-6 text-white transition hover:bg-boutique-sage-dark"><p class="text-[10px] uppercase tracking-[.18em] text-white/70">Catálogo</p><p class="mt-2 font-display text-2xl">Publicar una prenda ↗</p><p class="mt-2 text-xs text-white/75">Agrega detalles, tallas y fotos.</p></NuxtLink><NuxtLink to="/admin/estadisticas" class="rounded border border-stone-200 bg-white p-6 transition hover:border-boutique-sage-dark"><p class="text-[10px] uppercase tracking-[.18em] text-boutique-muted">Rendimiento</p><p class="mt-2 font-display text-2xl">Ver estadísticas ↗</p><p class="mt-2 text-xs text-boutique-muted">Vistas, solicitudes y ventas registradas.</p></NuxtLink></div></section></template>
