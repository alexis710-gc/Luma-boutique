<script setup lang="ts">
import type { ProductWithRelations } from '~/types/database'
const props = defineProps<{ product?: ProductWithRelations | null }>()
const emit = defineEmits<{ saved: [id: string] }>()
const { data: categories } = await useCategories()
const supabase = useSupabaseClient() as any
const { upload } = useImageUpload()
const toast = useToast()
const saving = ref(false)
const photos = ref<File[]>([])
const variantsText = ref('')
const form = reactive({ name: props.product?.name || '', code: props.product?.code || '', slug: props.product?.slug || '', description: props.product?.description || '', price: props.product ? Number(props.product.price) : 0, category_id: props.product?.category_id || '', is_active: props.product?.is_active ?? true, is_available: props.product?.is_available ?? true, is_featured: props.product?.is_featured ?? false })
variantsText.value = props.product?.product_variants.map(variant => `${variant.size}${variant.color ? `|${variant.color}` : ''}${variant.in_stock ? '' : '|agotado'}`).join('\n') || ''
watch(() => form.name, name => { if (!props.product || !form.slug) form.slug = slugify(name) })
function slugify(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
function parseVariants() { return variantsText.value.split('\n').map(line => line.trim()).filter(Boolean).map(line => { const [size, color, stock] = line.split('|').map(value => value.trim()); return { size, color: color && color !== 'agotado' ? color : null, in_stock: stock !== 'agotado' && color !== 'agotado' } }).filter(variant => variant.size) }
const submit = async () => {
  if (saving.value) return
  if (!form.name.trim() || !form.slug.trim() || !Number.isFinite(form.price) || form.price < 0) { toast.show('Revisa el nombre, enlace y precio del producto.'); return }
  saving.value = true
  const payload = { name: form.name.trim(), code: form.code.trim() || null, slug: form.slug.trim(), description: form.description.trim() || null, price: form.price, category_id: form.category_id || null, is_active: form.is_active, is_available: form.is_available, is_featured: form.is_featured }
  let productId = props.product?.id
  try {
    if (productId) {
      const { error } = await supabase.from('products').update(payload).eq('id', productId)
      if (error) throw error
    } else {
      const { data, error } = await supabase.from('products').insert(payload).select('id').single()
      if (error) throw error
      productId = data.id
    }
    if (productId) {
      const variants = parseVariants()
      const { error: deleteVariantsError } = await supabase.from('product_variants').delete().eq('product_id', productId)
      if (deleteVariantsError) throw deleteVariantsError
      if (variants.length) {
        const { error } = await supabase.from('product_variants').insert(variants.map(variant => ({ ...variant, product_id: productId })))
        if (error) throw error
      }
      if (photos.value.length) {
        const uploaded = await upload(productId, photos.value)
        const { data: existing } = await supabase.from('product_images').select('id').eq('product_id', productId).limit(1)
        const hasCover = Boolean(existing?.length)
        const { error } = await supabase.from('product_images').insert(uploaded.map((image, index) => ({ product_id: productId, path: image.path, sort_order: index, is_cover: !hasCover && index === 0 })))
        if (error) throw error
      }
    }
    toast.show(props.product ? 'Guardamos los cambios del producto.' : 'Publicamos el nuevo producto.')
    if (productId) emit('saved', productId)
  } catch (error: any) { toast.show(error?.message || 'No pudimos guardar el producto.') }
  finally { saving.value = false }
}
</script>

<template><form class="space-y-7" @submit.prevent="submit"><section class="admin-card grid gap-5 sm:grid-cols-2"><label class="filter-field sm:col-span-2"><span>Nombre de la prenda</span><input v-model="form.name" required maxlength="120" placeholder="Blusa de lino" /></label><label class="filter-field"><span>Código / referencia</span><input v-model="form.code" maxlength="40" placeholder="BLU-001" /></label><label class="filter-field"><span>Precio (USD)</span><input v-model.number="form.price" type="number" min="0" step="0.01" required placeholder="0.00" /></label><label class="filter-field"><span>Enlace del producto</span><input v-model="form.slug" required placeholder="blusa-de-lino" /></label><label class="filter-field"><span>Categoría</span><select v-model="form.category_id"><option value="">Sin categoría</option><option v-for="category in categories || []" :key="category.id" :value="category.id">{{ category.name }}</option></select></label><label class="filter-field sm:col-span-2"><span>Descripción</span><textarea v-model="form.description" rows="4" maxlength="2000" placeholder="Material, corte y recomendaciones de cuidado…"></textarea></label></section><VariantsEditor v-model="variantsText" /><section class="admin-card"><ImageUploader v-model="photos" /><div v-if="product?.product_images?.length" class="mt-5"><p class="mb-2 text-xs text-boutique-muted">Fotos actuales (se conservan)</p><div class="flex gap-2 overflow-x-auto"><img v-for="image in product.product_images" :key="image.id" :src="`${(useRuntimeConfig().public.supabase as any).url}/storage/v1/object/public/product-images/${image.path}`" alt="Foto actual del producto" class="h-20 w-16 rounded object-cover" /></div></div></section><section class="admin-card grid gap-3 sm:grid-cols-3"><label class="flex items-center gap-2 text-sm"><input v-model="form.is_active" type="checkbox" class="accent-boutique-rose" /> Publicado en la tienda</label><label class="flex items-center gap-2 text-sm"><input v-model="form.is_available" type="checkbox" class="accent-boutique-rose" /> Tiene existencias</label><label class="flex items-center gap-2 text-sm"><input v-model="form.is_featured" type="checkbox" class="accent-boutique-rose" /> Marcar como favorito</label></section><div class="flex flex-wrap justify-end gap-3"><NuxtLink to="/admin/productos" class="rounded-full border border-stone-300 px-5 py-3 text-sm">Cancelar</NuxtLink><button class="rounded-full bg-boutique-ink px-6 py-3 text-sm text-white disabled:opacity-50" :disabled="saving">{{ saving ? 'Guardando…' : product ? 'Guardar cambios' : 'Publicar prenda' }}</button></div></form></template>
