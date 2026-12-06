<template>
  <div class="layout">
    <a href="#conteudo" class="skip-link">Saltar para o conteúdo</a>
    <AppHeader />
    <main id="conteudo" class="layout__main">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout__main {
  flex: 1;
}
</style>
