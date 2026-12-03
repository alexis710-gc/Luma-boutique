<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const client = useSupabaseClient() as any
const { data: settings, refresh, error: loadError } = await useSettings()
const toast = useToast()
const saving = ref(false)
const form = reactive({ store_name: '', whatsapp_number: '', message_template: '' })
watch(settings, value => { if (value) Object.assign(form, { store_name: value.store_name, whatsapp_number: value.whatsapp_number, message_template: value.message_template }) }, { immediate: true })
const save = async () => {
  saving.value = true
  const { error } = await client.from('site_settings').update({ store_name: form.store_name.trim(), whatsapp_number: form.whatsapp_number.replace(/\D/g, ''), message_template: form.message_template.trim() }).eq('id', 1)
  saving.value = false
  if (error) toast.show('No pudimos guardar los ajustes.')
  else { await refresh(); toast.show('Guardamos los ajustes de la tienda.') }
}
useSeoMeta({ title: 'Ajustes | Panel de tienda' })
</script>

<template><section class="max-w-3xl"><div class="mb-7"><p class="eyebrow">Tu marca</p><h1 class="mt-2 font-display text-3xl sm:text-4xl">Ajustes de la tienda</h1><p class="mt-2 text-sm text-boutique-muted">Esta información aparece en el sitio y en los mensajes de WhatsApp.</p></div><p v-if="loadError" class="mb-5 rounded bg-red-50 p-4 text-sm text-red-800">No pudimos leer los ajustes. Verifica el permiso de administrador.</p><form class="admin-card space-y-5" @submit.prevent="save"><label class="filter-field"><span>Nombre de la tienda</span><input v-model="form.store_name" required maxlength="100" /></label><label class="filter-field"><span>WhatsApp de ventas</span><input v-model="form.whatsapp_number" required inputmode="tel" placeholder="50300000000" /><small class="text-[11px]">Incluye código de país, sin + ni espacios.</small></label><label class="filter-field"><span>Inicio del mensaje de WhatsApp</span><textarea v-model="form.message_template" rows="4" required maxlength="500"></textarea></label><div class="flex justify-end"><button class="rounded-full bg-boutique-ink px-6 py-3 text-sm text-white disabled:opacity-50" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar ajustes' }}</button></div></form></section></template>
