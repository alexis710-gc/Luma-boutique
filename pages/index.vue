<script setup lang="ts">
const { data: categories } = await useCategories()
const { data: products } = await useProducts().list()
const allProducts = computed(() => products.value || [])
const featured = computed(() => allProducts.value.filter(product => product.is_featured))
const homeProducts = computed(() => featured.value.length ? featured.value.slice(0, 4) : allProducts.value.slice(0, 4))
const heroImage = computed(() => coverImage(homeProducts.value[0]?.product_images))
useSeoMeta({ title: 'Inicio | Mi Tienda', description: 'Prendas seleccionadas para sentirte bien, a tu manera.' })
</script>

<template>
  <div>
    <section class="page-wrap pt-5 sm:pt-7">
      <div class="editorial-hero">
        <div class="relative z-10 px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-20">
          <p class="eyebrow">Una nueva forma de sentirte</p>
          <h1 class="mt-5 max-w-[620px] font-display text-[42px] leading-[1.04] tracking-[-.035em] sm:text-6xl lg:text-[72px]">Tu estilo,<br /><em class="font-normal text-boutique-rose">a tu manera.</em></h1>
          <p class="mt-5 max-w-sm text-sm leading-6 text-boutique-muted sm:text-base sm:leading-7">Prendas elegidas con cariño para acompañarte en cada momento, grande o pequeño.</p>
          <NuxtLink to="/coleccion" class="button-dark mt-8 inline-flex items-center gap-3">Descubrir la colección <span aria-hidden="true">↗</span></NuxtLink>
          <p class="mt-8 text-[10px] uppercase tracking-[.18em] text-boutique-muted">Piezas para todos tus días</p>
        </div>
        <div class="hero-art">
          <img v-if="heroImage" :src="heroImage" alt="Prenda destacada de la colección" width="800" height="1000" fetchpriority="high" class="h-full w-full object-cover" />
          <template v-else><div class="hero-art-orbit"></div><div class="hero-art-inner"></div><div class="relative z-10 px-8 text-center"><span class="font-display text-6xl italic text-boutique-rose/80">✧</span><p class="mt-3 text-[10px] uppercase tracking-[.24em] text-boutique-muted">Estilo con intención</p></div></template>
          <div class="hero-art-note"><span class="h-1.5 w-1.5 rounded-full bg-boutique-rose"></span> Hecho para ti</div>
        </div>
        <div class="hero-index">01 <span></span> 03</div>
      </div>
    </section>

    <section v-if="categories?.length" class="page-wrap py-12 sm:py-16">
      <div class="section-heading"><div><p class="eyebrow">Explora a tu ritmo</p><h2 class="mt-2 font-display text-3xl sm:text-4xl">¿Qué te gustaría encontrar?</h2></div><NuxtLink to="/coleccion" class="hidden text-xs uppercase tracking-[.16em] underline decoration-stone-300 underline-offset-4 sm:inline">Ver todo</NuxtLink></div>
      <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"><NuxtLink v-for="(category, index) in categories.slice(0, 4)" :key="category.id" :to="`/categoria/${category.slug}`" class="category-tile" :class="`category-tile-${index + 1}`"><span class="text-[10px] uppercase tracking-[.18em] text-boutique-muted">0{{ index + 1 }}</span><span class="mt-8 block font-display text-xl sm:text-2xl">{{ category.name }}</span><span class="mt-2 inline-flex items-center gap-2 text-[10px] uppercase tracking-[.12em]">Explorar <span>↗</span></span></NuxtLink></div>
    </section>

    <section v-if="homeProducts.length" class="border-y border-stone-100 bg-[#fcfaf8] py-12 sm:py-16"><div class="page-wrap"><div class="section-heading"><div><p class="eyebrow">Una selección para ti</p><h2 class="mt-2 font-display text-3xl sm:text-4xl">{{ featured.length ? 'Favoritos de la tienda' : 'Recién llegados' }}</h2></div><NuxtLink :to="featured.length ? '/favoritos' : '/coleccion'" class="text-xs uppercase tracking-[.16em] underline decoration-stone-300 underline-offset-4">Ver más</NuxtLink></div><div class="mt-7"><ProductGrid :products="homeProducts" /></div></div></section>

    <section class="page-wrap py-12 sm:py-16"><div class="rounded-sm bg-boutique-blush px-6 py-8 text-center sm:px-10 sm:py-11"><p class="eyebrow">Estamos para ayudarte</p><h2 class="mt-3 font-display text-2xl sm:text-3xl">El gusto también está en elegir con calma.</h2><p class="mx-auto mt-3 max-w-md text-sm leading-6 text-boutique-muted">Explora la colección, guarda tus favoritas y escríbenos cuando encuentres la indicada.</p><NuxtLink to="/coleccion" class="mt-5 inline-block text-xs uppercase tracking-[.15em] underline underline-offset-4">Entrar a la tienda ↗</NuxtLink></div></section>
  </div>
</template>
