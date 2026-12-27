<script setup lang="ts">
defineProps<{ title: string; text: string }>()
</script>

<template>
  <section class="callout my-10 rounded-[var(--radius-xl)] p-8 text-center sm:p-12">
    <h2 class="font-[var(--font-display)] text-3xl font-extrabold">{{ title }}</h2>
    <p class="mx-auto mt-3 max-w-lg text-white/80">{{ text }}</p>
    <NuxtLink to="/cadastro"
      ><UiButton size="lg" variant="secondary" class="mt-6"
        >Criar minha loja grátis</UiButton
      ></NuxtLink
    >
  </section>
</template>

<style scoped>
.callout {
  color: white;
  background: linear-gradient(150deg, #11291d, #155c3b);
}
</style>
