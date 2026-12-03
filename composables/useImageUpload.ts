export const useImageUpload = () => {
  const supabase = useSupabaseClient()
  const upload = async (productId: string, files: File[]) => {
    const { default: imageCompression } = await import('browser-image-compression')
    const uploaded: { path: string; name: string }[] = []
    for (const file of files) {
      const compressed = await imageCompression(file, { maxSizeMB: 0.2, maxWidthOrHeight: 1000, useWebWorker: true, fileType: 'image/webp' })
      const path = `products/${productId}/${crypto.randomUUID()}.webp`
      const { error } = await supabase.storage.from('product-images').upload(path, compressed, { contentType: 'image/webp', upsert: false })
      if (error) throw error
      uploaded.push({ path, name: file.name })
    }
    return uploaded
  }
  return { upload }
}
