<script setup lang="ts">
import type { ProductWithRelations } from '~/types/database'

const props = defineProps<{ product: ProductWithRelations }>()
const frontLoaded = ref(false)
const frontFailed = ref(false)
const backLoaded = ref(false)
const backFailed = ref(false)
const frontImage = computed(() => `/images/productos/${props.product.slug}-frente.webp`)
const backImage = computed(() => `/images/productos/${props.product.slug}-espalda.webp`)
</script>

<template>
  <article class="home-product-card group">
    <NuxtLink :to="`/producto/${product.slug}`" class="block">
      <div class="home-product-photo">
        <div v-if="!frontLoaded" class="home-product-placeholder"><span>Foto de frente · 3:4</span></div>
        <img
          v-if="!frontFailed"
          :src="frontImage"
          :alt="`${product.name} · vista frontal`"
          loading="lazy"
          width="750"
          height="1000"
          class="home-product-image"
          :class="{ 'is-loaded': frontLoaded, 'is-replaced': backLoaded }"
          @load="frontLoaded = true"
          @error="frontFailed = true"
        />
        <img
          v-if="!backFailed"
          :src="backImage"
          alt=""
          aria-hidden="true"
          loading="lazy"
          width="750"
          height="1000"
          class="home-product-image home-product-image-back"
          :class="{ 'is-loaded': backLoaded }"
          @load="backLoaded = true"
          @error="backFailed = true"
        />
        <span v-if="!product.is_available" class="home-product-status">Agotado</span>
        <span v-if="product.is_available && !backLoaded" class="home-product-open" aria-hidden="true">↗</span>
      </div>
      <div class="home-product-info">
        <p v-if="product.categories?.name" class="home-product-category">{{ product.categories.name }}</p>
        <h3>{{ product.name }}</h3>
        <p class="home-product-price">{{ formatPrice(Number(product.price)) }}</p>
      </div>
    </NuxtLink>
  </article>
</template>
