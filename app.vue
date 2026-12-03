<script setup lang="ts">
const config = useRuntimeConfig()
const supabaseConfigured = Boolean(config.public.supabaseConfigured)
</script>

<template>
  <NuxtLayout v-if="supabaseConfigured"><NuxtPage /></NuxtLayout>
  <main v-else class="grid min-h-screen place-items-center bg-boutique-sand px-5 py-12 text-boutique-ink">
    <section class="w-full max-w-xl rounded bg-white p-7 shadow-sm sm:p-10">
      <p class="text-xs uppercase tracking-[0.2em] text-boutique-sage-dark">Configuración inicial</p>
      <h1 class="mt-3 font-display text-3xl">Conecta tu proyecto de Supabase</h1>
      <p class="mt-4 leading-7 text-boutique-muted">La tienda está lista. Para cargar el catálogo, crea un proyecto de Supabase y añade sus credenciales al archivo <code class="rounded bg-boutique-sand px-1.5 py-0.5 text-boutique-ink">.env</code>.</p>
      <ol class="mt-5 list-decimal space-y-2 pl-5 text-sm leading-6">
        <li>Copia <code>.env.example</code> como <code>.env</code> en la carpeta del proyecto.</li>
        <li>Agrega <code>SUPABASE_URL</code> y <code>SUPABASE_KEY</code> (la clave pública anon/publishable).</li>
        <li>Reinicia el servidor con <code>npm run dev</code>.</li>
      </ol>
      <p class="mt-5 text-xs text-boutique-muted">No coloques la clave secreta ni la service_role en el frontend.</p>
    </section>
  </main>
</template>
