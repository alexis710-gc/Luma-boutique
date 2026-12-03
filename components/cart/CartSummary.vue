<script setup lang="ts">const cart = useCartStore()</script>
<template><div class="border-t border-stone-200 pt-4"><div class="flex justify-between text-lg font-semibold"><span>Total estimado</span><span>{{ formatPrice(cart.total) }}</span></div><p class="mt-1 text-xs text-boutique-muted">El precio final y el envío se coordinan por WhatsApp.</p></div></template>
