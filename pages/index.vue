<script setup lang="ts">
const { data: categories } = await useCategories()
const { data: products } = await useProducts().list()
const allProducts = computed(() => products.value || [])
const featured = computed(() => allProducts.value.filter(product => product.is_featured))
const homeProducts = computed(() => featured.value.length ? featured.value.slice(0, 4) : allProducts.value.slice(0, 4))
const heroImage = '/images/hero-modelo.webp'
const heroImageLoaded = ref(false)
const heroImageFailed = ref(false)
useSeoMeta({ title: 'Inicio | LUMA', description: 'Prendas seleccionadas para sentirte bien, a tu manera.' })

let revealObserver: IntersectionObserver | undefined
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

  const revealItems = [...document.querySelectorAll<HTMLElement>('.home-category-grid > *, .home-product-grid > *')]
  if (!revealItems.length) return

  revealItems.forEach((item, index) => {
    item.classList.add('motion-reveal')
    item.style.setProperty('--reveal-delay', `${index % 4 * 60}ms`)
  })

  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-revealed')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' })

  revealItems.forEach(item => revealObserver?.observe(item))
})
onBeforeUnmount(() => revealObserver?.disconnect())
</script>

<template>
  <main class="luma-home">
    <section class="page-wrap home-hero-wrap">
      <div class="home-hero">
        <div class="home-hero-copy">
          <h1>Tu estilo,<br /><em>a tu manera.</em></h1>
          <p class="home-hero-lead">Prendas casuales para acompañarte en cada momento.</p>
          <NuxtLink to="/coleccion" class="home-primary-button">Ver la colección <span aria-hidden="true">↗</span></NuxtLink>
        </div>
        <div class="home-hero-visual">
          <span class="home-hero-frame home-hero-frame-sage" aria-hidden="true"></span>
          <span class="home-hero-frame home-hero-frame-rose" aria-hidden="true"></span>
          <div class="home-hero-photo" role="img" aria-label="Espacio reservado para la foto principal de LUMA">
            <div v-if="!heroImageLoaded" class="home-photo-placeholder"><span>Foto principal · 4:5</span></div>
            <img
              v-if="!heroImageFailed"
              :src="heroImage"
              alt="Modelo con prendas casuales de LUMA"
              width="800"
              height="1000"
              fetchpriority="high"
              class="home-hero-image"
              :class="{ 'is-loaded': heroImageLoaded }"
              @load="heroImageLoaded = true"
              @error="heroImageFailed = true"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="page-wrap home-section home-categories">
      <div class="section-heading"><h2 class="font-display text-3xl sm:text-4xl">Categorías</h2><NuxtLink to="/coleccion" class="hidden text-xs uppercase tracking-[.16em] underline decoration-stone-300 underline-offset-4 sm:inline">Ver colección</NuxtLink></div>
      <div class="home-category-grid">
        <template v-if="categories?.length">
          <NuxtLink v-for="(category, index) in categories.slice(0, 4)" :key="category.id" :to="`/categoria/${category.slug}`" class="category-tile" :class="`category-tile-${index + 1}`"><span class="text-[10px] uppercase tracking-[.18em] text-boutique-muted">0{{ index + 1 }}</span><span class="mt-7 block font-display text-xl sm:text-2xl">{{ category.name }}</span><span class="mt-2 inline-flex items-center gap-2 text-[10px] uppercase tracking-[.12em]">Ver prendas <span>↗</span></span></NuxtLink>
        </template>
        <div v-else v-for="slot in 4" :key="slot" class="category-tile home-category-placeholder" aria-label="Marcador de categoría pendiente">
          <span class="home-placeholder-label">Marcador · categoría</span>
          <span class="home-category-placeholder-name">Categoría pendiente</span>
        </div>
      </div>
    </section>

    <section class="page-wrap home-section home-arrivals">
      <div class="section-heading"><h2 class="font-display text-3xl sm:text-4xl">{{ featured.length ? 'Favoritos de LUMA' : 'Recién llegados' }}</h2><NuxtLink :to="featured.length ? '/favoritos' : '/coleccion'" class="text-xs uppercase tracking-[.16em] underline decoration-stone-300 underline-offset-4">Ver más</NuxtLink></div>
      <div v-if="homeProducts.length" class="home-product-grid"><HomeProductCard v-for="product in homeProducts" :key="product.id" :product="product" /></div>
      <div v-else class="home-product-grid">
        <article v-for="slot in 4" :key="slot" class="home-product-placeholder-card" aria-label="Marcador de producto pendiente">
          <div class="home-product-photo home-product-placeholder"><span class="home-placeholder-label">Marcador · producto</span></div>
          <p class="home-product-placeholder-name">Producto pendiente</p>
        </article>
      </div>
    </section>
  </main>
</template>
