<script setup lang="ts">
import type { ProductWithRelations } from '~/types/database'

const props = defineProps<{ products: ProductWithRelations[] }>()
const emit = defineEmits<{ filter: [ids: string[]] }>()
const size = ref('')
const color = ref('')
const availability = ref<'all' | 'available' | 'soldout'>('all')
const minPrice = ref('')
const maxPrice = ref('')
const sort = ref<'newest' | 'price-asc' | 'price-desc'>('newest')
const expanded = ref(true)

const sizes = computed(() => [...new Set(props.products.flatMap(product => product.product_variants.map(variant => variant.size)))].sort((a, b) => a.localeCompare(b, 'es')))
const colors = computed(() => [...new Set(props.products.flatMap(product => product.product_variants.map(variant => variant.color).filter((value): value is string => Boolean(value))))].sort((a, b) => a.localeCompare(b, 'es')))
const activeCount = computed(() => Number(Boolean(size.value)) + Number(Boolean(color.value)) + Number(availability.value !== 'all') + Number(Boolean(minPrice.value)) + Number(Boolean(maxPrice.value)))

watch([() => props.products, size, color, availability, minPrice, maxPrice, sort], () => {
  const matching = props.products.filter(product => {
    const variants = product.product_variants || []
    const sizeMatches = !size.value || variants.some(variant => variant.size === size.value && variant.in_stock && (!color.value || variant.color === color.value))
    const colorMatches = !color.value || variants.some(variant => variant.color === color.value && variant.in_stock && (!size.value || variant.size === size.value))
    const availableMatches = availability.value === 'all' || (availability.value === 'available' ? product.is_available : !product.is_available)
    const lowerMatches = !minPrice.value || Number(product.price) >= Number(minPrice.value)
    const upperMatches = !maxPrice.value || Number(product.price) <= Number(maxPrice.value)
    return sizeMatches && colorMatches && availableMatches && lowerMatches && upperMatches
  })
  if (sort.value === 'price-asc') matching.sort((a, b) => Number(a.price) - Number(b.price))
  else if (sort.value === 'price-desc') matching.sort((a, b) => Number(b.price) - Number(a.price))
  emit('filter', matching.map(product => product.id))
}, { immediate: true })

function clearFilters() { size.value = ''; color.value = ''; availability.value = 'all'; minPrice.value = ''; maxPrice.value = ''; sort.value = 'newest' }
</script>

<template>
  <aside class="rounded border border-stone-200 bg-white p-4 sm:p-5" aria-label="Filtros de prendas">
    <div class="flex items-center justify-between"><button class="flex items-center gap-2 text-sm font-medium" :aria-expanded="expanded" @click="expanded = !expanded"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 6h16M7 12h10m-7 6h4" /></svg> Afinar búsqueda <span v-if="activeCount" class="grid h-5 min-w-5 place-items-center rounded-full bg-boutique-blush px-1 text-[10px]">{{ activeCount }}</span></button><button v-if="activeCount" class="text-xs text-boutique-muted underline underline-offset-4" @click="clearFilters">Limpiar</button></div>
    <div v-if="expanded" class="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
      <label class="filter-field"><span>Talla</span><select v-model="size"><option value="">Todas las tallas</option><option v-for="option in sizes" :key="option" :value="option">{{ option }}</option></select></label>
      <label class="filter-field"><span>Color</span><select v-model="color"><option value="">Todos los colores</option><option v-for="option in colors" :key="option" :value="option">{{ option }}</option></select></label>
      <label class="filter-field"><span>Disponibilidad</span><select v-model="availability"><option value="all">Todos</option><option value="available">Disponible</option><option value="soldout">Agotado</option></select></label>
      <div class="filter-field"><span>Precio (USD)</span><div class="flex items-center gap-2"><label class="sr-only" for="price-min">Precio mínimo</label><input id="price-min" v-model="minPrice" type="number" min="0" step="0.01" placeholder="Desde" /><span class="text-boutique-muted">—</span><label class="sr-only" for="price-max">Precio máximo</label><input id="price-max" v-model="maxPrice" type="number" min="0" step="0.01" placeholder="Hasta" /></div></div>
      <label class="filter-field sm:col-span-2 md:col-span-1 lg:col-span-2"><span>Ordenar por</span><select v-model="sort"><option value="newest">Más recientes</option><option value="price-asc">Precio: menor a mayor</option><option value="price-desc">Precio: mayor a menor</option></select></label>
    </div>
  </aside>
</template>
