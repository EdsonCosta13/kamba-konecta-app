/* Painel do utilizador (painel.html) — página protegida (data-guard="auth"). */
KC.page(function () {
  const user = KC.auth.user();
  if (!user) return;

  const esc = KC.escapeHtml;
  const isOrg = user.role === 'organizacao';
  const opportunities = KC.api.listOpportunities();

  document.getElementById('panel-first-name').textContent = String(user.name).split(' ')[0];
  document.getElementById('panel-intro').textContent = isOrg
    ? 'Aqui está o resumo das tuas oportunidades.'
    : 'Obrigado por fazeres parte desta comunidade.';

  // Dados de demonstração — ligar à API quando existir.
  const stats = isOrg
    ? [
        { label: 'Oportunidades publicadas', value: 3, icon: 'building', tone: 'primary' },
        { label: 'Voluntários inscritos', value: 47, icon: 'users', tone: 'secondary' },
        { label: 'Horas doadas', value: 312, icon: 'clock', tone: 'accent' },
      ]
    : [
        { label: 'Horas de voluntariado', value: 24, icon: 'clock', tone: 'primary', hint: '+6 este mês' },
        { label: 'Acções concluídas', value: 5, icon: 'check', tone: 'secondary' },
        { label: 'Candidaturas activas', value: 2, icon: 'heart', tone: 'accent' },
      ];
  document.getElementById('panel-stats').innerHTML = stats.map(KC.statCard).join('');

  // Próximas actividades (as duas primeiras por data)
  document.getElementById('panel-agenda').innerHTML = opportunities
    .slice(0, 2)
    .map(
      (opp) => `
      <li class="agenda__item">
        <span class="agenda__date">
          <strong>${esc(KC.formatDate(opp.date, { weekday: undefined, month: undefined }))}</strong>
          <small>${esc(KC.formatDate(opp.date, { weekday: undefined, day: undefined }))}</small>
        </span>
        <div class="agenda__info">
          <a href="oportunidade.html?id=${encodeURIComponent(opp.id)}">${esc(opp.title)}</a>
          <small>${KC.icon('clock', 14)}${esc(opp.schedule)}</small>
          <small>${KC.icon('map-pin', 14)}${esc(opp.municipality)}, ${esc(opp.province)}</small>
        </div>
        <span class="badge badge--secondary">Confirmado</span>
      </li>`,
    )
    .join('');

  // Recomendadas
  document.getElementById('panel-recommended').innerHTML = opportunities.slice(2, 5).map(KC.opportunityCard).join('');
});
