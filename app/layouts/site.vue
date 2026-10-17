<!-- Site institucional (página inicial): largura de página, não a coluna do cardápio. -->
<template>
  <div class="min-h-dvh bg-[var(--color-surface)] pt-[var(--safe-top)]">
    <main
      class="mx-auto w-full max-w-6xl px-[max(var(--gutter-mobile),var(--safe-left))] pb-[calc(var(--space-8)+var(--safe-bottom))] pt-4 sm:px-[var(--gutter-desktop)]"
    >
      <slot />
    </main>
  </div>
</template>
