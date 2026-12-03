<script setup lang="ts">
import type { Category } from '~/types/database'
const props = withDefaults(defineProps<{ categories: Category[]; modelValue: string; productCounts?: Record<string, number> }>(), { productCounts: () => ({}) })
defineEmits<{ 'update:modelValue': [value: string] }>()
const selectedName = computed(() => props.categories.find(category => category.id === props.modelValue)?.name || 'Todas las prendas')
</script>

<template>
  <div>
    <div class="category-chips md:hidden" aria-label="Filtrar por categoría">
      <button class="category-chip" :class="modelValue === '' ? 'category-chip-active' : ''" @click="$emit('update:modelValue', '')">Todo</button>
      <button v-for="category in categories" :key="category.id" class="category-chip" :class="modelValue === category.id ? 'category-chip-active' : ''" @click="$emit('update:modelValue', category.id)">{{ category.name }}</button>
    </div>
    <aside class="hidden md:block" aria-label="Categorías del catálogo">
      <p class="text-[10px] uppercase tracking-[.23em] text-boutique-muted">Explorar</p>
      <h3 class="mt-2 font-display text-xl">Categorías</h3>
      <nav class="mt-5 space-y-1">
        <button class="category-side-link" :class="modelValue === '' ? 'category-side-active' : ''" @click="$emit('update:modelValue', '')"><span>Todas las prendas</span><span class="text-xs text-boutique-muted">{{ Object.values(productCounts).reduce((sum, count) => sum + count, 0) }}</span></button>
        <button v-for="category in categories" :key="category.id" class="category-side-link" :class="modelValue === category.id ? 'category-side-active' : ''" @click="$emit('update:modelValue', category.id)"><span>{{ category.name }}</span><span class="text-xs text-boutique-muted">{{ productCounts[category.id] || 0 }}</span></button>
      </nav>
      <div class="mt-9 border-t border-stone-200 pt-5"><p class="font-display text-lg">Con calma, a tu manera.</p><p class="mt-2 text-xs leading-5 text-boutique-muted">Si tienes dudas sobre una talla o una prenda, te atendemos por WhatsApp.</p></div>
    </aside>
    <span class="sr-only" aria-live="polite">{{ selectedName }}</span>
  </div>
</template>
