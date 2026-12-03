export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()
  if (!user.value) return navigateTo({ path: '/admin/login', query: { next: to.fullPath } })
})
