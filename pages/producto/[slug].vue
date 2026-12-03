<script setup lang="ts">
import type { ProductWithRelations } from '~/types/database'
const route = useRoute(); const slug = String(route.params.slug)
const { data: product, error } = await useProducts().bySlug(slug)
const { data: settings } = await useSettings()
const selectedVariantId = ref(''); const cart = useCartStore(); const { askProduct } = useWhatsApp()
const selectedVariant = computed(() => product.value?.product_variants.find(variant => variant.id === selectedVariantId.value))
const toast = useToast()
const { record: recordView } = useProductView()
const viewedProductId = ref('')
watch(product, value => {
  if (value && value.id !== viewedProductId.value) {
    viewedProductId.value = value.id
    recordView(value.id)
  }
}, { immediate: true })
const addToCart = () => {
  if (!product.value || !product.value.is_available) return
  if (!selectedVariant.value) { toast.show('Elige una talla y color para continuar.'); return }
  cart.add({ product_id: product.value.id, name: product.value.name, code: product.value.code, price: Number(product.value.price), size: selectedVariant.value.size, color: selectedVariant.value.color, image: coverImage(product.value.product_images), slug: product.value.slug })
  toast.show('Listo, agregamos esta prenda a tu bolsa.')
}
const brandName = computed(() => settings.value?.store_name && settings.value.store_name !== 'Mi Tienda' ? settings.value.store_name : 'LUMA')
useSeoMeta({ title: () => `${product.value?.name || 'Producto'} | ${brandName.value}`, description: () => product.value?.description || 'Conoce este producto.' })
</script>
<template>
  <section v-if="error || !product" class="page-wrap py-16 text-center"><p class="text-boutique-muted">No encontramos este producto o no está disponible.</p><NuxtLink to="/" class="mt-4 inline-block underline">Volver a la tienda</NuxtLink></section>
  <section v-else class="page-wrap py-8 sm:py-12"><NuxtLink to="/coleccion" class="text-xs uppercase tracking-[.15em] text-boutique-muted hover:text-boutique-ink">← Volver a la colección</NuxtLink><div class="mt-5 grid gap-8 md:grid-cols-2 md:gap-12"><ProductGallery :images="product.product_images" :name="product.name" /><div class="md:sticky md:top-32 md:self-start"><p v-if="product.categories?.name" class="text-[10px] uppercase tracking-[.2em] text-boutique-rose">{{ product.categories.name }}</p><div class="mt-3 flex items-start justify-between gap-4"><h1 class="font-display text-3xl leading-tight sm:text-4xl">{{ product.name }}</h1><SoldOutBadge v-if="!product.is_available" /></div><p class="mt-4 text-lg">{{ formatPrice(Number(product.price)) }}</p><p v-if="product.code" class="mt-2 text-xs tracking-wide text-boutique-muted">Ref. {{ product.code }}</p><p v-if="product.description" class="mt-6 whitespace-pre-line border-t border-stone-200 pt-5 text-sm leading-7 text-boutique-muted">{{ product.description }}</p><div class="mt-7"><SizeSelector v-model="selectedVariantId" :variants="product.product_variants" /></div><div class="mt-7 space-y-3"><button class="w-full rounded-full bg-boutique-ink px-5 py-3 text-sm text-white transition hover:bg-boutique-sage-dark disabled:cursor-not-allowed disabled:opacity-40" :disabled="!product.is_available" @click="addToCart">Agregar a mi bolsa</button><button class="w-full rounded-full border border-stone-300 px-5 py-3 text-sm transition hover:border-boutique-sage-dark disabled:cursor-not-allowed disabled:opacity-40" :disabled="!product.is_available" @click="selectedVariant ? askProduct(product, selectedVariant.size, selectedVariant.color) : toast.show('Elige una talla y color para continuar.')">Consultar por WhatsApp</button></div><p class="mt-5 text-center text-[11px] text-boutique-muted">El pago y la entrega se coordinan directamente contigo.</p></div></div></section>
</template>
