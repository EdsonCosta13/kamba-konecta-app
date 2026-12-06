<script setup lang="ts">
// Guia de estilo vivo: mostra os tokens e componentes base do template.
useSeoMeta({ title: 'Guia de estilo', robots: 'noindex' })

const palette = [
  { name: 'Verde floresta', role: 'principal', hex: '#205B43', token: '--kc-forest', text: 'Identifica a marca; comunica esperança, crescimento e transformação comunitária.', dark: true },
  { name: 'Verde-azulado', role: 'secundária', hex: '#348477', token: '--kc-teal', text: 'Complementa a principal e organiza os conteúdos.', dark: true },
  { name: 'Âmbar', role: 'destaque', hex: '#E6A23C', token: '--kc-amber', text: 'Cria contraste e chama a atenção para acções e oportunidades.', dark: false },
  { name: 'Verde muito claro', role: 'fundo de apoio', hex: '#E7EFE8', token: '--kc-mint', text: 'Fundo de apoio que dá equilíbrio visual.', dark: false },
  { name: 'Branco quente', role: 'fundo principal', hex: '#F7F5EF', token: '--kc-cream', text: 'Fundo principal, limpo e acolhedor.', dark: false },
  { name: 'Carvão', role: 'texto', hex: '#26332E', token: '--kc-charcoal', text: 'Garante contraste e alta legibilidade nos textos.', dark: true },
]

const demoText = ref('')
</script>

<template>
  <div class="container guide">
    <header class="guide__head">
      <span class="eyebrow">Template base</span>
      <h1>Guia de estilo</h1>
      <p class="muted">Tokens e componentes reutilizáveis da Kamba Konecta. Definidos em <code>app/assets/css/main.css</code>.</p>
    </header>

    <section class="guide__section">
      <h2>Paleta de cores</h2>
      <ul class="swatches">
        <li v-for="c in palette" :key="c.hex" class="swatch">
          <span class="swatch__color" :style="{ background: c.hex, color: c.dark ? '#fff' : '#26332E' }">{{ c.hex }}</span>
          <div class="swatch__info">
            <strong>{{ c.name }}</strong> <BaseBadge tone="neutral">{{ c.role }}</BaseBadge>
            <p class="muted">{{ c.text }}</p>
            <code>var({{ c.token }})</code>
          </div>
        </li>
      </ul>
    </section>

    <section class="guide__section">
      <h2>Tipografia</h2>
      <BaseCard class="type">
        <p class="type__label">Poppins — títulos</p>
        <h1>Conectar pessoas</h1>
        <h2>Transformar comunidades</h2>
        <h3>Título de cartão</h3>
        <p class="type__label">Nunito Sans — texto corrido</p>
        <p>Acreditamos no poder das pessoas para construir comunidades mais solidárias e participativas.</p>
        <p class="muted">Texto secundário para descrições e metadados.</p>
      </BaseCard>
    </section>

    <section class="guide__section">
      <h2>Botões</h2>
      <div class="row">
        <BaseButton>Primário</BaseButton>
        <BaseButton variant="secondary">Secundário</BaseButton>
        <BaseButton variant="accent">Destaque</BaseButton>
        <BaseButton variant="outline">Contorno</BaseButton>
        <BaseButton variant="ghost">Discreto</BaseButton>
        <BaseButton loading>A carregar</BaseButton>
        <BaseButton disabled>Desactivado</BaseButton>
      </div>
      <div class="row">
        <BaseButton size="sm">Pequeno</BaseButton>
        <BaseButton size="md">Médio</BaseButton>
        <BaseButton size="lg">Grande <AppIcon name="arrow-right" :size="18" /></BaseButton>
      </div>
    </section>

    <section class="guide__section">
      <h2>Etiquetas</h2>
      <div class="row">
        <BaseBadge>Ambiente</BaseBadge>
        <BaseBadge tone="secondary">Educação</BaseBadge>
        <BaseBadge tone="accent">Inclusão social</BaseBadge>
        <BaseBadge tone="neutral">Pontual</BaseBadge>
      </div>
    </section>

    <section class="guide__section">
      <h2>Formulários</h2>
      <BaseCard class="forms">
        <BaseInput v-model="demoText" label="Nome completo" placeholder="Ex.: Ana Manuel" />
        <BaseInput label="Pesquisa" icon="search" placeholder="Pesquisar…" hint="Campo com ícone e dica." />
        <BaseInput label="Email" type="email" error="Introduz um email válido." />
        <BaseSelect label="Província" placeholder="Seleccionar…" :options="[{ value: 'Luanda', label: 'Luanda' }, { value: 'Huambo', label: 'Huambo' }]" />
      </BaseCard>
    </section>

    <section class="guide__section">
      <h2>Ícones</h2>
      <div class="row icons">
        <AppIcon
          v-for="i in ['heart', 'users', 'search', 'calendar', 'clock', 'map-pin', 'book', 'activity', 'leaf', 'smile', 'music', 'home', 'target', 'building', 'hand', 'mail']"
          :key="i"
          :name="i"
          :size="24"
          :label="i"
        />
      </div>
    </section>

    <section class="guide__section">
      <h2>Logótipo</h2>
      <div class="row logos">
        <BaseCard><AppLogo :height="64" /></BaseCard>
        <BaseCard class="logos__dark"><AppLogo variant="badge" :height="64" /></BaseCard>
        <BaseCard><AppLogo mark :height="72" /></BaseCard>
      </div>
    </section>
  </div>
</template>

<style scoped>
.guide {
  display: grid;
  gap: var(--space-7);
  padding-block: var(--space-7) var(--space-8);
}

.guide__head {
  display: grid;
  gap: var(--space-2);
}

.guide__section {
  display: grid;
  gap: var(--space-4);
}

.guide__section > h2 {
  font-size: var(--text-xl);
}

code {
  padding: 0.1rem 0.4rem;
  border-radius: 6px;
  background: var(--kc-mint);
  font-size: 0.85em;
  color: var(--kc-forest);
}

.swatches {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
}

.swatch {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.swatch__color {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 110px;
  min-height: 90px;
  border: 1px solid rgb(38 51 46 / 0.08);
  border-radius: var(--radius-md);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--text-sm);
}

.swatch__info {
  display: grid;
  gap: var(--space-1);
  align-content: center;
  justify-items: start;
  font-size: var(--text-sm);
}

.swatch__info strong {
  font-family: var(--font-display);
  font-size: var(--text-base);
}

.type {
  display: grid;
  gap: var(--space-3);
}

.type__label {
  margin-top: var(--space-3);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-secondary);
}

.type__label:first-child {
  margin-top: 0;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.forms {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  align-items: start;
}

.icons {
  gap: var(--space-5);
  color: var(--kc-forest);
}

.logos__dark {
  background: var(--kc-forest);
  border-color: var(--kc-forest);
}
</style>
