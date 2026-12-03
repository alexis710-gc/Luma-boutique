export const formatPrice = (price: number) => new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' }).format(price)
