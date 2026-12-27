<script setup lang="ts">
defineProps<{ image: string; alt: string; eager?: boolean }>()
</script>

<template>
  <div class="phone">
    <img
      :src="`/para/${image}.webp`"
      :alt="alt"
      width="600"
      height="1169"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
    />
  </div>
</template>

<style scoped>
.phone {
  width: min(100%, 17.5rem);
  margin-inline: auto;
  overflow: hidden;
  border: 0.5rem solid #14261c;
  border-radius: 2rem;
  background: #14261c;
  box-shadow: 0 24px 60px rgb(23 38 29 / 0.18);
}
.phone img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 1.5rem;
}
</style>
