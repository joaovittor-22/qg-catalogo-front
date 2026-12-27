<template>
  <figure class="mx-auto max-w-4xl">
    <!-- Nada é baixado antes do toque, só a capa. -->
    <video
      class="demo"
      controls
      playsinline
      preload="none"
      poster="/video/capa.webp"
      width="1920"
      height="1080"
      aria-label="Vídeo de 51 segundos: a loja funcionando, do pedido à entrega"
      data-testid="video-da-loja"
    >
      <source src="/video/loja.mp4" type="video/mp4" />
      <track kind="captions" src="/video/loja.vtt" srclang="pt-BR" label="Português" />
    </video>
    <figcaption class="mt-3 text-center text-sm text-[var(--color-muted)]">
      51 segundos, com lojas de demonstração. Produtos e preços são exemplos.
    </figcaption>
  </figure>
</template>

<style scoped>
.demo {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--radius-xl);
  background: #11291d;
  box-shadow: 0 24px 60px rgb(23 38 29 / 0.18);
}
</style>
