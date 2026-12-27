<template>
  <header class="flex items-center justify-between gap-3">
    <AppLogo />
    <nav class="flex items-center gap-2" aria-label="Acesso">
      <NuxtLink to="/login"><UiButton variant="ghost">Entrar</UiButton></NuxtLink>
      <NuxtLink to="/cadastro" class="hidden sm:block"
        ><UiButton>Criar minha loja</UiButton></NuxtLink
      >
    </nav>
  </header>
</template>
