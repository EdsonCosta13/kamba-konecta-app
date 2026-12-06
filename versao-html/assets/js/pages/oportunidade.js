/* Detalhe de uma oportunidade (oportunidade.html?id=...) e candidatura de demonstração. */
KC.page(function () {
  const main = document.getElementById('conteudo');
  const id = KC.param('id');
  const opp = id ? KC.api.getOpportunity(id) : null;

  if (!opp) {
    KC.renderNotFound(main);
    return;
  }

  const esc = KC.escapeHtml;
  const icon = KC.icon;
  const category = KC.getCategory(opp.category);
  const tone = KC.categoryTone(opp.category);
  const left = KC.spotsLeft(opp.spots, opp.spotsTaken);
  const filled = Math.round((opp.spotsTaken / opp.spots) * 100);

  document.title = `${opp.title} · ${KC.data.brand.name}`;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.setAttribute('content', opp.summary);

  main.innerHTML = `
    <section class="detail-head detail-head--${tone}">
      <div class="container">
        <a href="oportunidades.html" class="detail-head__back">${icon('arrow-left', 16)} Todas as oportunidades</a>
        <div class="detail-head__tags">
          <span class="detail-head__tag">${icon(category.icon, 14)} ${esc(category.label)}</span>
          <span class="detail-head__tag">${opp.commitment === 'recorrente' ? 'Recorrente' : 'Pontual'}</span>
        </div>
        <h1>${esc(opp.title)}</h1>
        <p class="detail-head__org">Organizado por <strong>${esc(opp.organization.name)}</strong></p>
      </div>
    </section>

    <div class="container detail">
      <article class="detail__main">
        <section>
          <h2>Sobre a oportunidade</h2>
          <p class="detail__lead">${esc(opp.summary)}</p>
          <p>${esc(opp.description)}</p>
        </section>

        <section>
          <h2>O que precisas</h2>
          <ul class="detail__reqs">
            ${opp.requirements.map((req) => `<li><span>${icon('check', 16)}</span>${esc(req)}</li>`).join('')}
          </ul>
        </section>

        <div class="card card--padded detail__org">
          <span class="detail__avatar" aria-hidden="true">${esc(opp.organization.initials)}</span>
          <div>
            <h3>${esc(opp.organization.name)}</h3>
            <p class="muted">Organização parceira da Kamba Konecta em ${esc(opp.province)}.</p>
          </div>
        </div>
      </article>

      <aside class="detail__aside">
        <div class="card card--padded info">
          <ul class="info__list">
            <li>
              ${icon('calendar')}
              <div>
                <small>Data</small>
                <strong>${esc(KC.formatDate(opp.date, { weekday: 'long', month: 'long', year: 'numeric' }))}</strong>
              </div>
            </li>
            <li>
              ${icon('clock')}
              <div>
                <small>Horário</small>
                <strong>${esc(opp.schedule)}</strong>
              </div>
            </li>
            <li>
              ${icon('map-pin')}
              <div>
                <small>Local</small>
                <strong>${esc(opp.municipality)}, ${esc(opp.province)}</strong>
              </div>
            </li>
            <li>
              ${icon('users')}
              <div>
                <small>Vagas</small>
                <strong>${left} de ${opp.spots} disponíveis</strong>
              </div>
            </li>
          </ul>

          <div class="info__progress" aria-hidden="true"><span style="width: ${filled}%"></span></div>

          <div id="apply-area" class="info__actions"></div>
        </div>
      </aside>
    </div>`;

  // --- Candidatura (demonstração, sem backend) ---
  const applyArea = document.getElementById('apply-area');

  function renderApply() {
    if (KC.auth.hasApplied(opp.id)) {
      applyArea.innerHTML = `
        <div class="info__success" role="status">
          ${icon('check', 20)}
          <span><strong>Candidatura enviada!</strong> A organização vai contactar-te em breve.</span>
        </div>`;
      return;
    }

    const full = left === 0;
    applyArea.innerHTML = `
      <button type="button" class="btn btn--accent btn--lg btn--block" ${full ? 'disabled' : ''}>
        ${full ? 'Vagas esgotadas' : 'Quero participar'}
      </button>
      ${!KC.auth.isLoggedIn() && !full ? '<p class="info__note">Vais precisar de iniciar sessão.</p>' : ''}`;

    const button = applyArea.querySelector('button');
    button.addEventListener('click', () => {
      if (!KC.auth.isLoggedIn()) {
        const back = `oportunidade.html?id=${encodeURIComponent(opp.id)}`;
        window.location.href = `entrar.html?redirect=${encodeURIComponent(back)}`;
        return;
      }
      KC.setLoading(button, true);
      setTimeout(() => {
        KC.auth.apply(opp.id);
        renderApply();
      }, 600);
    });
  }

  renderApply();
});
