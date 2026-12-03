<script setup lang="ts">const cart = useCartStore(); const drawerOpen = useState('cart-drawer-open', () => false)</script>
<template><button class="rounded-full bg-boutique-ink px-5 py-3 text-white hover:bg-black" @click="drawerOpen = true">Ver carrito · {{ cart.count }}</button></template>
