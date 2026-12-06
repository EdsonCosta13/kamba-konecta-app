/* Lista de oportunidades (oportunidades.html) — pesquisa, filtros por causa e província. */
KC.page(function () {
  const categories = KC.data.categories;
  const provinces = KC.data.provinces;

  const form = document.getElementById('filters');
  const searchInput = document.getElementById('filtro-pesquisa');
  const provinceSelect = document.getElementById('filtro-provincia');
  const chipsEl = document.getElementById('filtro-causas');
  const countEl = document.getElementById('results-count');
  const gridEl = document.getElementById('results-grid');
  const emptyEl = document.getElementById('results-empty');
  const clearBtn = document.getElementById('clear-filters');

  // Estado inicial vindo do URL (só aceita valores conhecidos)
  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('categoria') || '';
  const initialProvince = params.get('provincia') || '';
  const state = {
    q: params.get('q') || '',
    categoria: categories.some((c) => c.slug === initialCategory) ? initialCategory : '',
    provincia: provinces.includes(initialProvince) ? initialProvince : '',
  };

  // Opções de província
  provinceSelect.insertAdjacentHTML(
    'beforeend',
    provinces.map((p) => `<option value="${KC.escapeHtml(p)}">${KC.escapeHtml(p)}</option>`).join(''),
  );

  // Botões de causa
  chipsEl.innerHTML =
    `<button type="button" class="chip" data-category="">Todas</button>` +
    categories
      .map(
        (cat) =>
          `<button type="button" class="chip" data-category="${cat.slug}">${KC.icon(cat.icon, 16)} ${KC.escapeHtml(cat.label)}</button>`,
      )
      .join('');

  searchInput.value = state.q;
  provinceSelect.value = state.provincia;

  // --- Eventos ---
  form.addEventListener('submit', (e) => e.preventDefault());

  // Pesquisa com atraso de 300 ms (evita filtrar a cada tecla)
  let timer;
  searchInput.addEventListener('input', () => {
    updateClearButton();
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = searchInput.value;
      update();
    }, 300);
  });

  provinceSelect.addEventListener('change', () => {
    state.provincia = provinceSelect.value;
    update();
  });

  chipsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const slug = chip.dataset.category;
    state.categoria = slug && state.categoria !== slug ? slug : '';
    update();
  });

  function clearFilters() {
    clearTimeout(timer);
    searchInput.value = '';
    provinceSelect.value = '';
    state.q = '';
    state.categoria = '';
    state.provincia = '';
    update();
  }

  clearBtn.addEventListener('click', clearFilters);
  emptyEl.querySelector('[data-clear-filters]').addEventListener('click', clearFilters);

  // --- Renderização ---
  function updateClearButton() {
    clearBtn.hidden = !(searchInput.value || state.categoria || state.provincia);
  }

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.categoria) p.set('categoria', state.categoria);
    if (state.provincia) p.set('provincia', state.provincia);
    const qs = p.toString();
    try {
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
    } catch (e) {
      /* alguns navegadores limitam o histórico em file:// — os filtros continuam a funcionar */
    }
  }

  function update() {
    const results = KC.api.listOpportunities({
      q: state.q,
      category: state.categoria,
      province: state.provincia,
    });
    const count = results.length;

    countEl.innerHTML = `<strong>${count}</strong> ${count === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas'}`;
    gridEl.innerHTML = results.map(KC.opportunityCard).join('');
    gridEl.hidden = count === 0;
    emptyEl.hidden = count !== 0;

    chipsEl.querySelectorAll('.chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.category === state.categoria));
    });

    updateClearButton();
    syncUrl();
  }

  update();
});
