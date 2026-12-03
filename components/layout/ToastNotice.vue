<script setup lang="ts">const { message } = useToast()</script>
<template><Transition name="toast"><div v-if="message" class="fixed bottom-5 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded bg-boutique-ink px-5 py-4 text-center text-sm text-white shadow-xl" role="status" aria-live="polite">{{ message }}</div></Transition></template>
