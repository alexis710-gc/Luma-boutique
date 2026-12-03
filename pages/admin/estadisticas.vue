<script setup lang="ts">
import type { ProductWithRelations } from '~/types/database'
definePageMeta({ layout: 'admin', middleware: 'admin' })
const client = useSupabaseClient() as any
const toast = useToast()
const { data: products } = await useAsyncData('admin-products-for-stats', async () => {
  const { data, error } = await client.from('products').select('id,name,code,slug,price,is_active,is_available,product_variants(*)').order('name')
  if (error) throw error
  return (data || []) as ProductWithRelations[]
})
const { data: stats, pending, error, refresh } = await useAsyncData('admin-statistics', async () => {
  const [viewsResult, clicksResult, salesResult, itemsResult] = await Promise.all([
    client.from('product_views').select('product_id,created_at').order('created_at', { ascending: false }),
    client.from('whatsapp_clicks').select('product_id,quantity,source,created_at').order('created_at', { ascending: false }),
    client.from('sales').select('id,sold_at,note').order('sold_at', { ascending: false }),
    client.from('sale_items').select('id,sale_id,product_id,product_name,product_code,quantity,unit_price,size,color'),
  ])
  if (viewsResult.error) throw viewsResult.error
  if (clicksResult.error) throw clicksResult.error
  if (salesResult.error) throw salesResult.error
  if (itemsResult.error) throw itemsResult.error
  return { views: viewsResult.data || [], clicks: clicksResult.data || [], sales: salesResult.data || [], items: itemsResult.data || [] }
})

const selectedProductId = ref('')
const selectedVariantId = ref('')
const quantity = ref(1)
const soldPrice = ref(0)
const saleNote = ref('')
const savingSale = ref(false)
const saleProduct = computed(() => (products.value || []).find(product => product.id === selectedProductId.value))
const saleVariant = computed(() => saleProduct.value?.product_variants?.find(variant => variant.id === selectedVariantId.value))
watch(saleProduct, product => { soldPrice.value = product ? Number(product.price) : 0; selectedVariantId.value = '' })
const itemsWithSales = computed(() => {
  const items = stats.value?.items || []
  const byProduct = new Map<string, { quantity: number; revenue: number }>()
  for (const item of items) {
    if (!item.product_id) continue
    const current = byProduct.get(item.product_id) || { quantity: 0, revenue: 0 }
    current.quantity += Number(item.quantity)
    current.revenue += Number(item.quantity) * Number(item.unit_price)
    byProduct.set(item.product_id, current)
  }
  const viewCounts = new Map<string, number>()
  for (const view of stats.value?.views || []) if (view.product_id) viewCounts.set(view.product_id, (viewCounts.get(view.product_id) || 0) + 1)
  const clickCounts = new Map<string, number>()
  for (const click of stats.value?.clicks || []) if (click.product_id) clickCounts.set(click.product_id, (clickCounts.get(click.product_id) || 0) + Number(click.quantity || 1))
  return (products.value || []).map(product => ({ ...product, views: viewCounts.get(product.id) || 0, requests: clickCounts.get(product.id) || 0, sold: byProduct.get(product.id)?.quantity || 0, revenue: byProduct.get(product.id)?.revenue || 0 })).sort((a, b) => b.revenue - a.revenue || b.views - a.views)
})
const days = computed(() => Array.from({ length: 7 }, (_, index) => {
  const date = new Date(); date.setDate(date.getDate() - (6 - index))
  const key = date.toISOString().slice(0, 10)
  return { key, label: new Intl.DateTimeFormat('es-SV', { weekday: 'short' }).format(date).replace('.', ''), views: (stats.value?.views || []).filter(row => row.created_at.slice(0, 10) === key).length, clicks: (stats.value?.clicks || []).filter(row => row.created_at.slice(0, 10) === key).length, revenue: (stats.value?.sales || []).filter(row => row.sold_at.slice(0, 10) === key).reduce((sum, sale) => sum + (stats.value?.items || []).filter(item => item.sale_id === sale.id).reduce((sub, item) => sub + Number(item.quantity) * Number(item.unit_price), 0), 0) }
}))
const totalRevenue = computed(() => itemsWithSales.value.reduce((sum, product) => sum + product.revenue, 0))
const totalViews = computed(() => stats.value?.views.length || 0)
const totalClicks = computed(() => stats.value?.clicks.reduce((sum, click) => sum + Number(click.quantity || 1), 0) || 0)
const totalUnits = computed(() => stats.value?.items.reduce((sum, item) => sum + Number(item.quantity), 0) || 0)
const recentSales = computed(() => (stats.value?.sales || []).slice(0, 8).map(sale => ({ ...sale, items: (stats.value?.items || []).filter(item => item.sale_id === sale.id) })))
const formatSaleDate = (value: string) => new Intl.DateTimeFormat('es-SV', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/El_Salvador' }).format(new Date(value))
const recordSale = async () => {
  if (!saleProduct.value || savingSale.value) return
  savingSale.value = true
  const { data: sale, error: saleError } = await client.from('sales').insert({ note: saleNote.value.trim() || null }).select('id').single()
  if (saleError) { toast.show('No pudimos crear el registro de venta.'); savingSale.value = false; return }
  const { error: itemError } = await client.from('sale_items').insert({ sale_id: sale.id, product_id: saleProduct.value.id, product_name: saleProduct.value.name, product_code: saleProduct.value.code, quantity: Math.max(1, Math.min(1000, Number(quantity.value) || 1)), unit_price: Math.max(0, Number(soldPrice.value) || 0), size: saleVariant.value?.size || null, color: saleVariant.value?.color || null })
  if (itemError) { await client.from('sales').delete().eq('id', sale.id); toast.show('No pudimos guardar el detalle de la venta.') }
  else { saleNote.value = ''; quantity.value = 1; toast.show('Venta confirmada registrada.'); await refresh() }
  savingSale.value = false
}
useSeoMeta({ title: 'Estadísticas | Panel de tienda' })
</script>

<template>
  <section>
    <div class="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p class="eyebrow">Conoce tu tienda</p><h1 class="mt-2 font-display text-3xl sm:text-4xl">Estadísticas</h1><p class="mt-2 text-sm text-boutique-muted">Interés, visitas y ventas confirmadas desde el primer día.</p></div><button class="rounded-full border border-stone-300 px-4 py-2.5 text-xs" @click="refresh()">Actualizar datos</button></div>
    <p v-if="error" class="mb-6 rounded border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">Primero ejecuta <code>supabase/migrations/20261202_admin_metrics.sql</code> en Supabase. Esta migración crea el registro de vistas y ventas confirmadas.</p>
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><article class="admin-card"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Vistas de producto</p><p class="mt-3 font-display text-3xl">{{ pending ? '—' : totalViews }}</p><p class="mt-1 text-xs text-boutique-muted">Aperturas de detalle</p></article><article class="admin-card"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Interés por WhatsApp</p><p class="mt-3 font-display text-3xl">{{ pending ? '—' : totalClicks }}</p><p class="mt-1 text-xs text-boutique-muted">Unidades incluidas en solicitudes</p></article><article class="admin-card"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Unidades vendidas</p><p class="mt-3 font-display text-3xl">{{ pending ? '—' : totalUnits }}</p><p class="mt-1 text-xs text-boutique-muted">Confirmadas por ti</p></article><article class="admin-card"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Venta registrada</p><p class="mt-3 font-display text-3xl">{{ formatPrice(totalRevenue) }}</p><p class="mt-1 text-xs text-boutique-muted">Importe antes de envío</p></article></div>

    <div class="mt-5 grid gap-5 xl:grid-cols-2"><article class="admin-card"><div class="flex items-start justify-between"><div><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Actividad reciente</p><h2 class="mt-1 font-display text-xl">Vistas y WhatsApp</h2></div><span class="text-[10px] text-boutique-muted">Últimos 7 días</span></div><div class="mt-6 flex h-48 items-end gap-3 border-b border-stone-200 pb-2"> <div v-for="day in days" :key="day.key" class="flex h-full flex-1 flex-col items-center justify-end gap-2"><div class="flex h-[150px] w-full items-end justify-center gap-1"><div class="w-[34%] rounded-t bg-boutique-rose/70" :style="{ height: `${Math.max(4, day.views / Math.max(1, ...days.map(d => d.views)) * 100)}%` }" :title="`${day.views} vistas`"></div><div class="w-[34%] rounded-t bg-boutique-ink/75" :style="{ height: `${Math.max(4, day.clicks / Math.max(1, ...days.map(d => d.clicks)) * 100)}%` }" :title="`${day.clicks} clics`"></div></div><span class="text-[9px] capitalize text-boutique-muted">{{ day.label }}</span></div></div><div class="mt-4 flex gap-5 text-[10px] text-boutique-muted"><span class="flex items-center gap-2"><i class="h-2 w-2 rounded-full bg-boutique-rose"></i>Vistas</span><span class="flex items-center gap-2"><i class="h-2 w-2 rounded-full bg-boutique-ink"></i>Clics WhatsApp</span></div></article>
      <article class="admin-card"><div class="flex items-start justify-between"><div><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Cierres confirmados</p><h2 class="mt-1 font-display text-xl">Ventas por día</h2></div><span class="text-[10px] text-boutique-muted">Últimos 7 días</span></div><div class="mt-6 flex h-48 items-end gap-3 border-b border-stone-200 pb-2"><div v-for="day in days" :key="day.key" class="flex h-full flex-1 flex-col items-center justify-end gap-2"><div class="flex h-[150px] w-full items-end"><div class="w-full rounded-t bg-boutique-rose/80" :style="{ height: `${Math.max(3, day.revenue / Math.max(1, ...days.map(d => d.revenue)) * 100)}%` }" :title="formatPrice(day.revenue)"></div></div><span class="text-[9px] capitalize text-boutique-muted">{{ day.label }}</span></div></div><div class="mt-4 flex items-center gap-2 text-[10px] text-boutique-muted"><i class="h-2 w-2 rounded-full bg-boutique-rose"></i>Venta registrada</div></article></div>

    <article class="admin-card mt-5"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Cierre de pedidos</p><h2 class="mt-1 font-display text-xl">Registrar una venta confirmada</h2><p class="mt-2 text-xs leading-5 text-boutique-muted">Usa esto cuando ya hayas confirmado el pedido con la clienta. Los clics de WhatsApp nunca se cuentan como venta por sí solos.</p><form class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5" @submit.prevent="recordSale"><label class="filter-field xl:col-span-2"><span>Prenda</span><select v-model="selectedProductId" required><option value="">Elige un producto</option><option v-for="product in products || []" :key="product.id" :value="product.id">{{ product.name }}{{ product.code ? ` · ${product.code}` : '' }}</option></select></label><label class="filter-field"><span>Talla / color</span><select v-model="selectedVariantId"><option value="">Sin variante</option><option v-for="variant in saleProduct?.product_variants || []" :key="variant.id" :value="variant.id">{{ variant.size }}{{ variant.color ? ` · ${variant.color}` : '' }}</option></select></label><label class="filter-field"><span>Cantidad</span><input v-model.number="quantity" type="number" min="1" max="1000" required /></label><label class="filter-field"><span>Precio unitario</span><input v-model.number="soldPrice" type="number" min="0" step="0.01" required /></label><label class="filter-field sm:col-span-2 xl:col-span-4"><span>Nota (opcional)</span><input v-model="saleNote" placeholder="Ej. Pedido recogido en tienda" /></label><button class="self-end rounded-full bg-boutique-ink px-5 py-3 text-sm text-white disabled:opacity-50" :disabled="savingSale || !selectedProductId">{{ savingSale ? 'Guardando…' : 'Registrar venta' }}</button></form></article>

    <article class="admin-card mt-5"><div class="mb-4"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Rendimiento del catálogo</p><h2 class="mt-1 font-display text-xl">Productos</h2></div><div class="overflow-x-auto"><table class="w-full min-w-[620px] text-left text-sm"><thead class="border-b border-stone-200 text-[10px] uppercase tracking-[.12em] text-boutique-muted"><tr><th class="py-3 pr-3">Prenda</th><th class="px-3 py-3">Vistas</th><th class="px-3 py-3">Interés</th><th class="px-3 py-3">Unidades</th><th class="px-3 py-3 text-right">Venta</th></tr></thead><tbody><tr v-for="product in itemsWithSales" :key="product.id" class="border-b border-stone-100"><td class="py-3 pr-3"><NuxtLink :to="`/admin/productos/${product.id}`" class="font-medium underline decoration-stone-300 underline-offset-4">{{ product.name }}</NuxtLink><p v-if="product.code" class="text-[10px] text-boutique-muted">{{ product.code }}</p></td><td class="px-3 py-3">{{ product.views }}</td><td class="px-3 py-3">{{ product.requests }}</td><td class="px-3 py-3">{{ product.sold }}</td><td class="px-3 py-3 text-right">{{ formatPrice(product.revenue) }}</td></tr><tr v-if="!itemsWithSales.length"><td colspan="5" class="py-8 text-center text-xs text-boutique-muted">Agrega productos para empezar a ver su rendimiento.</td></tr></tbody></table></div></article>
    <article class="admin-card mt-5"><div class="mb-4"><p class="text-[10px] uppercase tracking-[.15em] text-boutique-muted">Historial</p><h2 class="mt-1 font-display text-xl">Últimas ventas confirmadas</h2></div><div v-if="recentSales.length" class="divide-y divide-stone-100"><div v-for="sale in recentSales" :key="sale.id" class="flex flex-wrap items-start justify-between gap-3 py-3"><div><p v-for="item in sale.items" :key="item.id" class="text-sm">{{ item.quantity }} × {{ item.product_name }}<span v-if="item.size" class="text-boutique-muted"> · {{ item.size }}<template v-if="item.color"> · {{ item.color }}</template></span></p><p v-if="sale.note" class="mt-1 text-xs text-boutique-muted">{{ sale.note }}</p><p class="mt-1 text-[10px] text-boutique-muted">{{ formatSaleDate(sale.sold_at) }}</p></div><p class="text-sm font-medium">{{ formatPrice(sale.items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unit_price), 0)) }}</p></div></div><p v-else class="py-6 text-center text-xs text-boutique-muted">Todavía no registras ventas confirmadas.</p></article>
  </section>
</template>
