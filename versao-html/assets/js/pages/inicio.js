/* Página inicial (index.html) — números, oportunidades em destaque e causas. */
KC.page(function () {
  // Números da plataforma
  const stats = KC.api.getStats();
  const statItems = [
    { value: stats.volunteers, label: 'voluntários inscritos' },
    { value: stats.organizations, label: 'organizações parceiras' },
    { value: stats.hours, label: 'horas de voluntariado' },
    { value: stats.communities, label: 'comunidades apoiadas' },
  ];
  document.getElementById('stats-grid').innerHTML = statItems
    .map(
      (item) => `
      <div class="stats__item">
        <dt>${item.label}</dt>
        <dd>${KC.formatNumber(item.value)}</dd>
      </div>`,
    )
    .join('');

  // Três oportunidades mais próximas
  document.getElementById('featured-grid').innerHTML = KC.api
    .listOpportunities({ limit: 3 })
    .map(KC.opportunityCard)
    .join('');

  // Causas — cada uma abre a lista já filtrada
  document.getElementById('causes-list').innerHTML = KC.data.categories
    .map(
      (cat) => `
      <li>
        <a href="oportunidades.html?categoria=${encodeURIComponent(cat.slug)}" class="causes__item">
          <span class="causes__icon causes__icon--${cat.tone}">${KC.icon(cat.icon, 24)}</span>
          <span>
            <strong>${KC.escapeHtml(cat.label)}</strong>
            <small>${KC.escapeHtml(cat.description)}</small>
          </span>
        </a>
      </li>`,
    )
    .join('');
});
