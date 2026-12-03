export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      categories: Table<{ id: string; name: string; slug: string; sort_order: number; is_active: boolean; created_at: string }, { name: string; slug: string; sort_order?: number; is_active?: boolean }, { name?: string; slug?: string; sort_order?: number; is_active?: boolean }>
      products: Table<{ id: string; code: string | null; name: string; slug: string; description: string | null; price: number; category_id: string | null; is_active: boolean; is_available: boolean; is_featured: boolean; created_at: string; updated_at: string }, { code?: string | null; name: string; slug: string; description?: string | null; price: number; category_id?: string | null; is_active?: boolean; is_available?: boolean; is_featured?: boolean }, { code?: string | null; name?: string; slug?: string; description?: string | null; price?: number; category_id?: string | null; is_active?: boolean; is_available?: boolean; is_featured?: boolean }>
      product_images: Table<{ id: string; product_id: string; path: string; sort_order: number; is_cover: boolean; created_at: string }, { product_id: string; path: string; sort_order?: number; is_cover?: boolean }, { path?: string; sort_order?: number; is_cover?: boolean }>
      product_variants: Table<{ id: string; product_id: string; size: string; color: string | null; in_stock: boolean; created_at: string }, { product_id: string; size: string; color?: string | null; in_stock?: boolean }, { size?: string; color?: string | null; in_stock?: boolean }>
      whatsapp_clicks: Table<{ id: string; product_id: string | null; size: string | null; quantity: number; source: 'product' | 'cart'; created_at: string }, { product_id?: string | null; size?: string | null; quantity?: number; source?: 'product' | 'cart' }, never>
      product_views: Table<{ id: string; product_id: string; created_at: string }, { product_id: string }, never>
      sales: Table<{ id: string; sold_at: string; note: string | null; created_at: string }, { sold_at?: string; note?: string | null }, { sold_at?: string; note?: string | null }>
      sale_items: Table<{ id: string; sale_id: string; product_id: string | null; product_name: string; product_code: string | null; quantity: number; unit_price: number; size: string | null; color: string | null }, { sale_id: string; product_id?: string | null; product_name: string; product_code?: string | null; quantity: number; unit_price: number; size?: string | null; color?: string | null }, { product_name?: string; product_code?: string | null; quantity?: number; unit_price?: number; size?: string | null; color?: string | null }>
      site_settings: Table<{ id: number; store_name: string; whatsapp_number: string; message_template: string; updated_at: string }, { id?: number; store_name: string; whatsapp_number: string; message_template: string }, { store_name?: string; whatsapp_number?: string; message_template?: string }>
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

type Table<Row, Insert, Update> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] }

export type Category = Database['public']['Tables']['categories']['Row']
export type Product = Database['public']['Tables']['products']['Row']
export type ProductImage = Database['public']['Tables']['product_images']['Row']
export type ProductVariant = Database['public']['Tables']['product_variants']['Row']
export type SiteSettings = Database['public']['Tables']['site_settings']['Row']
export type ProductWithRelations = Product & { product_images: ProductImage[]; product_variants: ProductVariant[]; categories?: Pick<Category, 'name' | 'slug'> | null }
