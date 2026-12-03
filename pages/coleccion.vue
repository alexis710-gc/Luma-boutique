<script setup lang="ts">
const { data: categories, pending: categoriesPending, error: categoriesError } = await useCategories()
const { data: products, pending, error } = await useProducts().list()
const selected = ref('')
const allProducts = computed(() => products.value || [])
const visibleProducts = computed(() => selected.value ? allProducts.value.filter(product => product.category_id === selected.value) : allProducts.value)
const productCounts = computed(() => allProducts.value.reduce<Record<string, number>>((counts, product) => {
  if (product.category_id) counts[product.category_id] = (counts[product.category_id] || 0) + 1
  return counts
}, {}))
useSeoMeta({ title: 'Colección | Mi Tienda', description: 'Explora la colección completa de prendas.' })
</script>

<template>
  <main class="min-h-[70vh] bg-[#fcfaf8] py-10 sm:py-14"><div class="page-wrap">
    <div class="mb-8 border-b border-stone-200 pb-7 sm:mb-10 sm:pb-9"><p class="eyebrow">Descubre algo para ti</p><h1 class="mt-2 font-display text-4xl sm:text-5xl">La colección</h1><p class="mt-3 max-w-lg text-sm leading-6 text-boutique-muted">Mira con calma. Filtra por categoría y encuentra esa prenda que ya te imaginas usando.</p></div>
    <p v-if="categoriesError || error" class="mb-6 rounded border border-red-100 bg-red-50 p-4 text-sm text-red-800">No pudimos cargar la colección. Revisa tu conexión e inténtalo de nuevo.</p>
    <div v-if="categoriesPending" class="mb-5 h-10 animate-pulse rounded bg-boutique-sand md:hidden"></div><div v-else-if="categories?.length" class="mb-6 md:hidden"><CategoryFilter :categories="categories" v-model="selected" /></div>
    <div class="grid gap-8 md:grid-cols-[190px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12"><div class="hidden border-r border-stone-200 pr-6 md:block lg:pr-9"><CategoryFilter :categories="categories || []" :product-counts="productCounts" v-model="selected" /></div><div><div class="mb-5 flex items-center justify-between border-b border-stone-200 pb-3"><p class="text-sm">{{ selected ? categories?.find(category => category.id === selected)?.name : 'Todas las prendas' }}</p><p class="text-xs text-boutique-muted">{{ visibleProducts.length }} {{ visibleProducts.length === 1 ? 'resultado' : 'resultados' }}</p></div><div v-if="pending" class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3"><div v-for="n in 6" :key="n" class="aspect-[4/5] animate-pulse bg-boutique-sand"></div></div><ProductGrid v-else :products="visibleProducts" /></div></div>
  </div></main>
</template>
