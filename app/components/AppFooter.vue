<script setup lang="ts">
const { brand } = useAppConfig()
const year = new Date().getFullYear()

const columns = [
  {
    title: 'Plataforma',
    links: [
      { label: 'Oportunidades', to: '/oportunidades' },
      { label: 'Como funciona', to: '/#como-funciona' },
      { label: 'Impacto em números', to: '/impacto' },
      { label: 'Histórias e vídeos', to: '/historias' },
      { label: 'Registar organização', to: '/registar?tipo=organizacao' },
    ],
  },
  {
    title: 'Kamba Konecta',
    links: [
      { label: 'Sobre nós', to: '/sobre' },
      { label: 'Entrar', to: '/entrar' },
      { label: 'Criar conta', to: '/registar' },
      { label: 'Guia de estilo', to: '/guia-de-estilo' },
    ],
  },
]
</script>

<template>
  <footer class="footer">
    <div class="container footer__grid">
      <div class="footer__brand">
        <AppLogo variant="badge" :height="42" />
        <p class="footer__tagline">{{ brand.tagline }}</p>
        <a :href="`mailto:${brand.email}`" class="footer__contact">
          <AppIcon name="mail" :size="16" />{{ brand.email }}
        </a>
        <span class="footer__contact"><AppIcon name="map-pin" :size="16" />{{ brand.location }}</span>
      </div>

      <nav v-for="col in columns" :key="col.title" class="footer__col" :aria-label="col.title">
        <h2 class="footer__title">{{ col.title }}</h2>
        <ul>
          <li v-for="link in col.links" :key="link.label">
            <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="footer__col">
        <h2 class="footer__title">Segue-nos</h2>
        <ul>
          <li v-for="s in brand.social" :key="s.label">
            <a :href="s.href" rel="noopener">{{ s.label }}</a>
          </li>
        </ul>
      </div>
    </div>

    <div class="container footer__bottom">
      <span>© {{ year }} {{ brand.name }}. Todos os direitos reservados.</span>
      <span class="footer__made">Feito com <AppIcon name="heart" :size="14" label="amor" /> em Angola</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  margin-top: auto;
  padding-top: var(--space-8);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.82);
  overflow: hidden;
}

/* Onda âmbar decorativa, tal como na identidade visual */
.footer::before {
  content: '';
  position: absolute;
  right: -120px;
  top: -160px;
  width: 360px;
  height: 360px;
  border-radius: 50%;
  border: 36px solid rgb(230 162 60 / 0.18);
  pointer-events: none;
}

.footer__grid {
  position: relative;
  display: grid;
  gap: var(--space-6);
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

@media (min-width: 900px) {
  .footer__grid {
    grid-template-columns: 1.6fr repeat(3, 1fr);
  }
}

.footer__brand {
  display: grid;
  gap: var(--space-3);
  align-content: start;
}

.footer__tagline {
  max-width: 280px;
  margin-top: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 500;
  color: var(--kc-white);
}

.footer__contact {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: rgb(255 255 255 / 0.82);
}

.footer__title {
  margin-bottom: var(--space-3);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--kc-amber);
}

.footer__col ul {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer a {
  color: rgb(255 255 255 / 0.82);
}

.footer a:hover {
  color: var(--kc-white);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.footer__bottom {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-3);
  margin-top: var(--space-7);
  padding-block: var(--space-5);
  border-top: 1px solid rgb(255 255 255 / 0.14);
  font-size: var(--text-xs);
}

.footer__made {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.footer__made :deep(svg) {
  color: var(--kc-amber);
  fill: var(--kc-amber);
}
</style>
