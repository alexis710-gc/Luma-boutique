import { defineStore } from 'pinia'

export interface CartItem {
  product_id: string; name: string; code: string | null; price: number; size: string; color: string | null; image: string; quantity: number; slug: string
}

const KEY = 'boutique-cart-v1'

export const useCartStore = defineStore('cart', {
  state: () => ({ items: [] as CartItem[], hydrated: false }),
  getters: {
    count: state => state.items.reduce((sum, item) => sum + item.quantity, 0),
    total: state => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  },
  actions: {
    hydrate() {
      if (!import.meta.client || this.hydrated) return
      try {
        const stored = localStorage.getItem(KEY)
        const parsed = stored ? JSON.parse(stored) : []
        this.items = Array.isArray(parsed) ? parsed.filter(item => item && typeof item.product_id === 'string' && typeof item.size === 'string').map(item => ({ ...item, quantity: Math.max(1, Math.min(10, Number(item.quantity) || 1)) })) : []
      } catch { this.items = [] }
      this.hydrated = true
    },
    persist() {
      if (!import.meta.client) return
      try { localStorage.setItem(KEY, JSON.stringify(this.items)) } catch { /* El carrito sigue disponible en memoria. */ }
    },
    add(item: Omit<CartItem, 'quantity'>) {
      const found = this.items.find(row => row.product_id === item.product_id && row.size === item.size && row.color === item.color)
      if (found) found.quantity = Math.min(10, found.quantity + 1)
      else this.items.push({ ...item, quantity: 1 })
      this.persist()
    },
    setQuantity(index: number, quantity: number) { if (this.items[index]) { this.items[index].quantity = Math.max(1, Math.min(10, Math.floor(quantity) || 1)); this.persist() } },
    remove(index: number) { this.items.splice(index, 1); this.persist() },
    clear() { this.items = []; this.persist() },
    replace(items: CartItem[]) { this.items = items; this.persist() },
  },
})
