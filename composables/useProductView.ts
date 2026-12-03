export const useProductView = () => {
  const client = useSupabaseClient()
  const record = (productId: string) => {
    if (!import.meta.client) return
    void client.from('product_views').insert({ product_id: productId }).then(() => {})
  }
  return { record }
}
