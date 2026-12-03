<script setup lang="ts">
definePageMeta({ layout: false })
const client = useSupabaseClient()
const route = useRoute()
const email = ref('')
const password = ref('')
const pending = ref(false)
const errorMessage = ref('')
const submit = async () => {
  if (pending.value) return
  pending.value = true
  errorMessage.value = ''
  const { error } = await client.auth.signInWithPassword({ email: email.value.trim(), password: password.value })
  pending.value = false
  if (error) { errorMessage.value = 'No pudimos iniciar sesión. Revisa tu correo y contraseña.'; return }
  const next = typeof route.query.next === 'string' && route.query.next.startsWith('/admin') ? route.query.next : '/admin'
  await navigateTo(next)
}
useSeoMeta({ title: 'Acceso administrador | LUMA' })
</script>

<template><main class="luma-public-layout admin-login grid min-h-screen place-items-center px-4 py-10"><div class="admin-login-card w-full max-w-md"><NuxtLink to="/" class="mb-7 inline-flex text-xs text-boutique-muted transition hover:text-boutique-ink">← Volver a la tienda</NuxtLink><img src="/images/encabezado1.png" alt="LUMA Moda Femenina" width="3780" height="1890" class="header-brand-icon mx-auto mb-6" /><h1 class="text-center font-display text-3xl text-boutique-ink">Bienvenida de nuevo</h1><p class="mt-2 text-center text-sm leading-6 text-boutique-muted">Inicia sesión para gestionar prendas y revisar cómo va la tienda.</p><form class="mt-7 space-y-4" @submit.prevent="submit"><label class="filter-field"><span>Correo electrónico</span><input v-model="email" type="email" autocomplete="username" required placeholder="tu@correo.com" /></label><label class="filter-field"><span>Contraseña</span><input v-model="password" type="password" autocomplete="current-password" required placeholder="Tu contraseña" /></label><p v-if="errorMessage" class="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{{ errorMessage }}</p><button class="admin-primary-button w-full rounded-full px-5 py-3 text-sm text-white transition disabled:opacity-50" :disabled="pending">{{ pending ? 'Ingresando…' : 'Iniciar sesión' }}</button></form><p class="mt-5 text-xs leading-5 text-boutique-muted">El acceso se configura desde Supabase Auth. El registro público permanece desactivado.</p></div></main></template>
