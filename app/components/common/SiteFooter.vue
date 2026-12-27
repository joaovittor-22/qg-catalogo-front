<template>
  <footer
    class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] py-6 text-sm text-[var(--color-muted)]"
  >
    <AppLogo />
    <nav class="flex flex-wrap gap-4" aria-label="Documentos">
      <NuxtLink to="/termos" class="underline underline-offset-2">Termos de Uso</NuxtLink>
      <NuxtLink to="/privacidade" class="underline underline-offset-2"
        >Política de Privacidade</NuxtLink
      >
      <NuxtLink to="/login" class="underline underline-offset-2">Entrar</NuxtLink>
    </nav>
  </footer>
</template>
