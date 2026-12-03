import type { ProductWithRelations } from '~/types/database'
import type { CartItem } from '~/stores/cart'

export const useWhatsApp = () => {
  const supabase = useSupabaseClient()
  const settings = useSettings()
  const toast = useToast()
  const notify = (message: string) => { if (import.meta.client) toast.show(message) }
  const open = (message: string, tab?: Window | null) => {
    const number = settings.data.value?.whatsapp_number?.replace(/\D/g, '')
    if (!number || number.includes('XXXXXXXX')) { tab?.close(); notify('La tienda aún no ha configurado su número de WhatsApp.'); return false }
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    if (tab) tab.location.href = url
    else window.open(url, '_blank', 'noopener,noreferrer')
    return true
  }
  const track = (rows: { product_id: string; size: string; quantity: number; source: 'product' | 'cart' }[]) => {
    void supabase.from('whatsapp_clicks').insert(rows).then(() => {})
  }
  const askProduct = (product: ProductWithRelations, size: string, color?: string | null) => {
    if (!product.is_available || !size) { notify(product.is_available ? 'Elige una talla para continuar.' : 'Este producto está agotado.'); return }
    const base = settings.data.value?.message_template || 'Hola, me interesa este producto:'
    const link = `${window.location.origin}/producto/${product.slug}`
    const message = `${base}\n${product.name}${product.code ? ` (${product.code})` : ''}\nTalla: ${size}${color ? ` · Color: ${color}` : ''}\n${link}`
    track([{ product_id: product.id, size, quantity: 1, source: 'product' }])
    open(message)
  }
  const askCart = async (cart: ReturnType<typeof useCartStore>) => {
    if (!cart.items.length) return
    // Reserve the new tab during the click gesture; mobile browsers can block a popup after the network check.
    const tab = window.open('about:blank', '_blank')
    if (!tab) { notify('Permite las ventanas emergentes para abrir WhatsApp.'); return }
    const current = [...cart.items]
    const ids = [...new Set(current.map(item => item.product_id))]
    const { data, error } = await supabase.from('products').select('id,name,code,slug,price,is_active,is_available').in('id', ids)
    if (error) { tab.close(); notify('No pudimos revisar los productos. Intenta de nuevo.'); return }
    const products = new Map((data || []).map(product => [product.id, product]))
    const unavailable = current.filter(item => { const product = products.get(item.product_id); return !product || !product.is_active || !product.is_available })
    const changed = current.filter(item => { const product = products.get(item.product_id); return product && Number(product.price) !== item.price })
    if (unavailable.length || changed.length) {
      const remaining = current.filter(item => !unavailable.some(row => row.product_id === item.product_id))
        .map(item => ({ ...item, name: products.get(item.product_id)?.name || item.name, code: products.get(item.product_id)?.code ?? item.code, slug: products.get(item.product_id)?.slug || item.slug, price: Number(products.get(item.product_id)?.price ?? item.price) }))
      cart.replace(remaining)
      tab.close()
      notify(`${unavailable.length ? `${unavailable.length} producto(s) agotados o ya no disponibles se quitaron. ` : ''}${changed.length ? 'Actualizamos los precios del carrito.' : ''} Revisa el pedido antes de enviarlo.`)
      return
    }
    const base = settings.data.value?.message_template || 'Hola, quiero hacer este pedido:'
    const total = current.reduce((sum, item) => sum + item.quantity * item.price, 0)
    const lines = current.map(item => `${item.quantity} × ${item.name}${item.code ? ` (${item.code})` : ''} · Talla ${item.size}${item.color ? ` · ${item.color}` : ''} · ${formatPrice(item.price)} c/u\n${window.location.origin}/producto/${item.slug}`)
    const tail = `\nTotal estimado: ${formatPrice(total)}\nEl pago y el envío se coordinan por este chat`
    let message = `${base}\n\n${lines.join('\n\n')}${tail}`
    if (`https://wa.me/${settings.data.value?.whatsapp_number || ''}?text=${encodeURIComponent(message)}`.length > 1800) {
      message = `${base}\n\n${current.map(item => `${item.quantity} × ${item.name}${item.code ? ` (${item.code})` : ''} · Talla ${item.size}${item.color ? ` · ${item.color}` : ''} · ${formatPrice(item.price)} c/u`).join('\n')}${tail}`
    }
    if (`https://wa.me/${settings.data.value?.whatsapp_number || ''}?text=${encodeURIComponent(message)}`.length > 1800) { tab.close(); notify('El pedido es muy largo. Divide tu pedido en dos y vuelve a intentarlo.'); return }
    track(current.map(item => ({ product_id: item.product_id, size: item.size, quantity: item.quantity, source: 'cart' as const })))
    open(message, tab)
  }
  return { askProduct, askCart }
}
