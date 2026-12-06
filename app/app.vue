<script setup lang="ts">
const { brand } = useAppConfig()

useHead({
  titleTemplate: (title) =>
    title ? `${title} · ${brand.name}` : `${brand.name} — ${brand.tagline}`,
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <!-- Barra fina no topo durante a navegação (só aparece se demorar mais de 200 ms) -->
  <NuxtLoadingIndicator color="linear-gradient(90deg, #348477, #E6A23C)" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
