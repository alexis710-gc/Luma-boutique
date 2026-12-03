<script setup lang="ts">
const client = useSupabaseClient()
const loggingOut = ref(false)
const logout = async () => {
  loggingOut.value = true
  await client.auth.signOut()
  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="luma-public-layout admin-workspace min-h-screen flex flex-col">
    <AppHeader :admin-mode="true" :logging-out="loggingOut" @admin-logout="logout" />
    <main class="admin-workspace-main page-wrap w-full flex-1 py-7 sm:py-9 lg:py-12"><slot /></main>
    <AppFooter />
    <CartDrawer />
    <ToastNotice />
  </div>
</template>
