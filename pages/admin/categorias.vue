<script setup lang="ts">
import type { Category } from '~/types/database'
definePageMeta({ layout: 'admin', middleware: 'admin' })
const client = useSupabaseClient() as any
const toast = useToast()
const { data: categories, pending, error, refresh } = await useAsyncData('admin-categories', async () => {
  const { data, error } = await client.from('categories').select('*').order('sort_order').order('name')
  if (error) throw error
  return data as Category[]
})
const name = ref('')
const slug = ref('')
const saving = ref(false)
const slugify = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
watch(name, value => { slug.value = slugify(value) })
const create = async () => {
  saving.value = true
  const { error } = await client.from('categories').insert({ name: name.value.trim(), slug: slug.value, sort_order: categories.value?.length || 0, is_active: true })
  saving.value = false
  if (error) toast.show('No pudimos crear la categoría. Revisa que el nombre no esté repetido.')
  else { name.value = ''; slug.value = ''; await refresh(); toast.show('Categoría agregada a la tienda.') }
}
const toggle = async (category: Category) => {
  const { error } = await client.from('categories').update({ is_active: !category.is_active }).eq('id', category.id)
  if (error) toast.show('No pudimos actualizar la categoría.')
  else await refresh()
}
useSeoMeta({ title: 'Categorías | Panel de tienda' })
</script>

<template><section class="max-w-4xl"><div class="mb-7"><p class="eyebrow">Ordena el catálogo</p><h1 class="mt-2 font-display text-3xl sm:text-4xl">Categorías</h1><p class="mt-2 text-sm text-boutique-muted">Por ejemplo: vestidos, blusas, pantalones o accesorios.</p></div><p v-if="error" class="mb-5 rounded bg-red-50 p-4 text-sm text-red-800">No pudimos cargar las categorías.</p><form class="admin-card mb-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" @submit.prevent="create"><label class="filter-field"><span>Nombre</span><input v-model="name" required maxlength="60" placeholder="Vestidos" /></label><label class="filter-field"><span>Enlace</span><input v-model="slug" required maxlength="70" placeholder="vestidos" /></label><button class="rounded-full bg-boutique-ink px-5 py-3 text-sm text-white disabled:opacity-50" :disabled="saving">{{ saving ? 'Guardando…' : 'Agregar categoría' }}</button></form><div v-if="pending" class="h-40 animate-pulse rounded bg-white"></div><div v-else class="divide-y divide-stone-100 rounded border border-stone-200 bg-white"><div v-for="category in categories || []" :key="category.id" class="flex flex-wrap items-center justify-between gap-3 p-4"><div><p class="font-medium">{{ category.name }}</p><p class="mt-1 text-xs text-boutique-muted">/categoria/{{ category.slug }}</p></div><button class="rounded-full border px-3 py-1.5 text-xs" :class="category.is_active ? 'border-green-200 text-green-800' : 'border-stone-200 text-boutique-muted'" @click="toggle(category)">{{ category.is_active ? 'Visible · Ocultar' : 'Oculta · Mostrar' }}</button></div><p v-if="!categories?.length" class="p-8 text-center text-sm text-boutique-muted">Aún no hay categorías. Crea una para organizar las prendas.</p></div></section></template>
