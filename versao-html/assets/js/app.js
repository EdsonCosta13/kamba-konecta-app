/* ==========================================================================
   Kamba Konecta — Núcleo partilhado por todas as páginas

   - Ícones SVG, formatação e acesso aos dados (substitui a API /api/*)
   - Sessão de demonstração guardada em localStorage (substitui useAuth)
   - Cabeçalho, rodapé e painéis de layout (substitui AppHeader/AppFooter)
   - Componentes gerados em JS (cartão de oportunidade, cartão de estatística)

   Cada página HTML declara no <body>:
     data-page="nome"             identifica a página (link activo no menu)
     data-guard="auth" | "guest"  opcional — protege a página (como os middlewares)
   e regista a sua lógica com:  KC.page(function () { ... })
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.KC_DATA;
  const LOCALE = 'pt-AO';

  /* ------------------------------------------------------------------------
     Ícones (traço 24×24). Para adicionar um ícone, acrescente uma entrada
     com o conteúdo interno do <svg>.
     ------------------------------------------------------------------------ */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    heart:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
    'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    leaf:
      '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    building:
      '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
    dashboard:
      '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    sparkle:
      '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>',
    hand: '<path d="M11 12V5a2 2 0 1 1 4 0v7M15 9a2 2 0 1 1 4 0v5a8 8 0 0 1-8 8h-1a7 7 0 0 1-6.2-3.7l-2.3-4.5a2 2 0 0 1 3.4-2l1.6 2.2V6a2 2 0 1 1 4 0v6"/>',
  };

  /** Devolve o HTML de um ícone. `label` torna-o acessível; sem label é decorativo. */
  function icon(name, size, options) {
    const opts = options || {};
    const s = size || 20;
    const cls = ['app-icon', opts.className].filter(Boolean).join(' ');
    const a11y = opts.label ? `role="img" aria-label="${escapeHtml(opts.label)}"` : 'aria-hidden="true"';
    return (
      `<svg class="${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
      `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${ICONS[name] || ''}</svg>`
    );
  }

  /** Substitui cada <i data-icon="nome" data-size="18"></i> do HTML pelo SVG correspondente. */
  function hydrateIcons(root) {
    (root || document).querySelectorAll('i[data-icon]').forEach((el) => {
      el.outerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 20, {
        label: el.dataset.label,
        className: el.className,
      });
    });
  }

  /* ------------------------------------------------------------------------
     Utilitários
     ------------------------------------------------------------------------ */
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
  }

  /** "2026-11-21" → "sábado, 21/11" (opções do Intl.DateTimeFormat podem ser sobrepostas) */
  function formatDate(iso, options) {
    // Meio-dia UTC evita que o fuso horário mude o dia.
    const date = new Date(`${iso}T12:00:00Z`);
    const base = { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' };
    return new Intl.DateTimeFormat(LOCALE, Object.assign(base, options)).format(date);
  }

  /** 18350 → "18 350" */
  function formatNumber(value) {
    return new Intl.NumberFormat(LOCALE).format(value);
  }

  function spotsLeft(spots, taken) {
    return Math.max(spots - taken, 0);
  }

  function initials(name) {
    return String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  /** Remove acentos para pesquisas ("educacao" encontra "Educação"). */
  function normalize(text) {
    return String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  /** Lê um parâmetro do URL actual (?id=..., ?tipo=...). */
  function param(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /** Nome do ficheiro actual + query, ex.: "oportunidade.html?id=abc". */
  function currentPage() {
    const file = window.location.pathname.split('/').pop() || 'index.html';
    return file + window.location.search;
  }

  /**
   * Aceita apenas páginas internas deste site (ex.: "painel.html?x=1")
   * para evitar redireccionamentos abertos para outros domínios.
   */
  function safeRedirect(value, fallback) {
    const ok = typeof value === 'string' && /^[a-z0-9-]+\.html(?:[?#].*)?$/i.test(value);
    return ok ? value : fallback || 'painel.html';
  }

  /* ------------------------------------------------------------------------
     Dados (substitui GET /api/opportunities, /api/opportunities/:id, /api/stats)
     ------------------------------------------------------------------------ */
  function getCategory(slug) {
    return DATA.categories.find((c) => c.slug === slug) || DATA.categories[0];
  }

  function categoryTone(slug) {
    return getCategory(slug).tone;
  }

  const api = {
    /** Filtros: { q, category, province, limit } — resultados ordenados por data. */
    listOpportunities(filters) {
      const f = filters || {};
      const needle = normalize(String(f.q || '').trim());
      const results = DATA.opportunities
        .filter((o) => !f.category || o.category === f.category)
        .filter((o) => !f.province || o.province === f.province)
        .filter(
          (o) =>
            !needle || normalize(`${o.title} ${o.summary} ${o.organization.name} ${o.municipality}`).includes(needle),
        )
        .sort((a, b) => a.date.localeCompare(b.date));
      return f.limit ? results.slice(0, f.limit) : results;
    },

    getOpportunity(id) {
      return DATA.opportunities.find((o) => o.id === id) || null;
    },

    getStats() {
      return DATA.stats;
    },
  };

  /* ------------------------------------------------------------------------
     Armazenamento local. Funciona também ao abrir os ficheiros com duplo
     clique (file://). Se o navegador bloquear o localStorage, usa memória.
     ------------------------------------------------------------------------ */
  const memory = {};

  const store = {
    get(key) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return key in memory ? memory[key] : null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        memory[key] = value;
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (e) {
        /* sem armazenamento disponível */
      }
      delete memory[key];
    },
  };

  /* ------------------------------------------------------------------------
     Autenticação de demonstração (sem backend)
     ------------------------------------------------------------------------ */
  const USER_KEY = 'kc_user';

  function newId() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  const auth = {
    user() {
      return store.get(USER_KEY);
    },

    isLoggedIn() {
      return !!auth.user();
    },

    login(email) {
      const name = email.split('@')[0] || 'Voluntário';
      const user = {
        id: newId(),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email,
        role: 'voluntario',
        applications: [],
      };
      store.set(USER_KEY, user);
      return user;
    },

    register(data) {
      const user = { id: newId(), name: data.name, email: data.email, role: data.role, applications: [] };
      store.set(USER_KEY, user);
      return user;
    },

    logout() {
      store.remove(USER_KEY);
      window.location.href = 'index.html';
    },

    /** Candidaturas ficam guardadas no utilizador da sessão. */
    hasApplied(opportunityId) {
      const user = auth.user();
      return !!(user && Array.isArray(user.applications) && user.applications.includes(opportunityId));
    },

    apply(opportunityId) {
      const user = auth.user();
      if (!user) return;
      const list = Array.isArray(user.applications) ? user.applications : [];
      if (!list.includes(opportunityId)) list.push(opportunityId);
      user.applications = list;
      store.set(USER_KEY, user);
    },
  };

  /* ------------------------------------------------------------------------
     Protecção de páginas (equivalente aos middlewares auth/guest)
     Corre logo que o script é executado, antes de a página ser montada.
     ------------------------------------------------------------------------ */
  let redirecting = false;

  function runGuard() {
    const guard = document.body ? document.body.dataset.guard : undefined;
    if (guard === 'auth' && !auth.isLoggedIn()) {
      redirecting = true;
      window.location.replace('entrar.html?redirect=' + encodeURIComponent(currentPage()));
    } else if (guard === 'guest' && auth.isLoggedIn()) {
      redirecting = true;
      window.location.replace('painel.html');
    }
  }

  runGuard();

  /* ------------------------------------------------------------------------
     Componentes
     ------------------------------------------------------------------------ */
  const LOGOS = {
    full: { src: 'assets/img/logo-kamba-konecta.webp', ratio: 392 / 160 },
    mark: { src: 'assets/img/logo-kamba-konecta-simbolo.webp', ratio: 257 / 360 },
  };

  /**
   * Logótipo oficial.
   *   logo()                     completo, para fundos claros
   *   logo({ variant: 'badge' }) dentro de um selo claro, para fundos escuros
   *   logo({ mark: true })       só o símbolo "K"
   */
  function logo(options) {
    const o = Object.assign({ variant: 'default', mark: false, height: 44, alt: DATA.brand.name }, options);
    const img = o.mark ? LOGOS.mark : LOGOS.full;
    const width = Math.round(o.height * img.ratio);
    const cls = o.variant === 'badge' ? 'logo logo--badge' : 'logo';
    return (
      `<span class="${cls}" style="--logo-h: ${o.height}px">` +
      `<img src="${img.src}" alt="${escapeHtml(o.alt)}" width="${width}" height="${o.height}" class="logo__img" decoding="async" />` +
      `</span>`
    );
  }

  /** Cartão de oportunidade (equivalente a components/opportunity/Card.vue). */
  function opportunityCard(o) {
    const category = getCategory(o.category);
    const tone = categoryTone(o.category);
    const left = spotsLeft(o.spots, o.spotsTaken);
    const filled = Math.round((o.spotsTaken / o.spots) * 100);
    const href = `oportunidade.html?id=${encodeURIComponent(o.id)}`;

    return `
      <article class="card card--interactive opp">
        <div class="opp__band opp__band--${tone}">
          ${icon(category.icon, 26)}
          ${icon(category.icon, 120, { className: 'opp__band-bg' })}
        </div>
        <div class="opp__body">
          <div class="opp__tags">
            <span class="badge badge--${tone}">${escapeHtml(category.label)}</span>
            <span class="badge badge--neutral">${o.commitment === 'recorrente' ? 'Recorrente' : 'Pontual'}</span>
          </div>
          <h3 class="opp__title"><a href="${href}" class="opp__link">${escapeHtml(o.title)}</a></h3>
          <p class="opp__summary">${escapeHtml(o.summary)}</p>
          <ul class="opp__meta">
            <li>${icon('calendar', 16)}${escapeHtml(formatDate(o.date))}</li>
            <li>${icon('map-pin', 16)}${escapeHtml(o.municipality)}, ${escapeHtml(o.province)}</li>
          </ul>
          <div class="opp__footer">
            <span class="opp__org">
              <span class="opp__avatar" aria-hidden="true">${escapeHtml(o.organization.initials)}</span>
              ${escapeHtml(o.organization.name)}
            </span>
            <span class="opp__spots${left === 0 ? ' opp__spots--full' : ''}">${left === 0 ? 'Esgotado' : `${left} vagas`}</span>
          </div>
          <div class="opp__progress" role="progressbar" aria-valuenow="${filled}" aria-valuemin="0" aria-valuemax="100"
               aria-label="${filled}% das vagas preenchidas"><span style="width: ${filled}%"></span></div>
        </div>
      </article>`;
  }

  /** Cartão de estatística do painel (equivalente a components/dashboard/StatCard.vue). */
  function statCard(s) {
    const tone = s.tone || 'primary';
    return `
      <div class="card card--padded stat">
        <span class="stat__icon stat__icon--${tone}">${icon(s.icon, 22)}</span>
        <div>
          <p class="stat__value">${escapeHtml(s.value)}</p>
          <p class="stat__label">${escapeHtml(s.label)}</p>
          ${s.hint ? `<p class="stat__hint">${escapeHtml(s.hint)}</p>` : ''}
        </div>
      </div>`;
  }

  /** Conteúdo da página 404 (também usado quando uma oportunidade não existe). */
  function renderNotFound(container) {
    container.innerHTML = `
      <section class="error">
        <div class="container error__inner">
          ${logo({ mark: true, height: 96, alt: '' })}
          <p class="error__code">404</p>
          <h1>Esta página perdeu-se pelo caminho</h1>
          <p class="muted">A página que procuras não existe ou foi movida. Mas há muitas causas à tua espera!</p>
          <div class="error__actions">
            <a href="index.html" class="btn btn--primary btn--md">Voltar ao início</a>
            <a href="oportunidades.html" class="btn btn--outline btn--md">Ver oportunidades</a>
          </div>
        </div>
      </section>`;
    document.title = `Página não encontrada · ${DATA.brand.name}`;
  }

  /* ------------------------------------------------------------------------
     Formulários
     ------------------------------------------------------------------------ */

  /**
   * Mostra/esconde o erro de um campo .field. A mensagem de ajuda original
   * (data-hint no <input>) volta a aparecer quando o erro desaparece.
   */
  function setFieldError(input, message) {
    const field = input.closest('.field');
    const desc = field && field.querySelector('.field__desc');
    if (field) field.classList.toggle('field--error', !!message);
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    if (desc) {
      const text = message || input.dataset.hint || '';
      desc.textContent = text;
      desc.hidden = !text;
    }
  }

  /** Estado "a carregar" de um botão: spinner + desactivado. */
  function setLoading(button, loading) {
    button.disabled = loading;
    if (loading) {
      button.setAttribute('aria-busy', 'true');
      if (!button.querySelector('.btn__spinner')) {
        button.insertAdjacentHTML('afterbegin', '<span class="btn__spinner" aria-hidden="true"></span>');
      }
    } else {
      button.removeAttribute('aria-busy');
      const spinner = button.querySelector('.btn__spinner');
      if (spinner) spinner.remove();
    }
  }

  /* ------------------------------------------------------------------------
     Layout: cabeçalho, rodapé, painel de autenticação e topo do painel
     ------------------------------------------------------------------------ */
  const NAV = [
    { label: 'Início', href: 'index.html', page: 'inicio' },
    { label: 'Oportunidades', href: 'oportunidades.html', page: 'oportunidades' },
    // Âncoras não ficam "activas" só por estarmos na página inicial
    { label: 'Como funciona', href: 'index.html#como-funciona' },
    { label: 'Sobre nós', href: 'sobre.html', page: 'sobre' },
  ];

  function renderHeader(el) {
    const page = document.body.dataset.page;
    const links = NAV.map((l) => {
      const current = l.page && l.page === page ? ' aria-current="page"' : '';
      return `<li><a href="${l.href}" class="header__link"${current}>${l.label}</a></li>`;
    }).join('');

    const actions = auth.isLoggedIn()
      ? `<a href="painel.html" class="btn btn--primary btn--sm">${icon('dashboard', 16)} O meu painel</a>`
      : `<a href="entrar.html" class="btn btn--ghost btn--sm">Entrar</a>
         <a href="registar.html" class="btn btn--accent btn--sm">Quero ser voluntário</a>`;

    el.innerHTML = `
      <div class="container header__inner">
        <a href="index.html" class="header__brand" aria-label="Kamba Konecta — página inicial">${logo({ height: 50 })}</a>
        <nav id="main-nav" class="header__nav" aria-label="Navegação principal">
          <ul class="header__links">${links}</ul>
          <div class="header__actions">${actions}</div>
        </nav>
        <button type="button" class="header__toggle" aria-controls="main-nav"></button>
      </div>`;

    // Menu móvel
    const toggle = el.querySelector('.header__toggle');
    function setOpen(open) {
      el.classList.toggle('header--open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = `${icon(open ? 'x' : 'menu', 24)}<span class="sr-only">${open ? 'Fechar menu' : 'Abrir menu'}</span>`;
    }
    setOpen(false);
    toggle.addEventListener('click', () => setOpen(!el.classList.contains('header--open')));
    el.querySelector('.header__nav').addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('header--open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Sombra ao fazer scroll
    const onScroll = () => el.classList.toggle('header--scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function renderFooter(el) {
    const b = DATA.brand;
    const columns = [
      {
        title: 'Plataforma',
        links: [
          { label: 'Oportunidades', href: 'oportunidades.html' },
          { label: 'Como funciona', href: 'index.html#como-funciona' },
          { label: 'Registar organização', href: 'registar.html?tipo=organizacao' },
        ],
      },
      {
        title: 'Kamba Konecta',
        links: [
          { label: 'Sobre nós', href: 'sobre.html' },
          { label: 'Entrar', href: 'entrar.html' },
          { label: 'Criar conta', href: 'registar.html' },
          { label: 'Guia de estilo', href: 'guia-de-estilo.html' },
        ],
      },
    ];

    const navs = columns
      .map(
        (col) => `
        <nav class="footer__col" aria-label="${col.title}">
          <h2 class="footer__title">${col.title}</h2>
          <ul>${col.links.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join('')}</ul>
        </nav>`,
      )
      .join('');

    el.innerHTML = `
      <div class="container footer__grid">
        <div class="footer__brand">
          ${logo({ variant: 'badge', height: 42 })}
          <p class="footer__tagline">${b.tagline}</p>
          <a href="mailto:${b.email}" class="footer__contact">${icon('mail', 16)}${b.email}</a>
          <span class="footer__contact">${icon('map-pin', 16)}${b.location}</span>
        </div>
        ${navs}
        <div class="footer__col">
          <h2 class="footer__title">Segue-nos</h2>
          <ul>${b.social.map((s) => `<li><a href="${s.href}" rel="noopener">${s.label}</a></li>`).join('')}</ul>
        </div>
      </div>
      <div class="container footer__bottom">
        <span>© ${new Date().getFullYear()} ${b.name}. Todos os direitos reservados.</span>
        <span class="footer__made">Feito com ${icon('heart', 14, { label: 'amor' })} em Angola</span>
      </div>`;
  }

  /** Painel verde à esquerda nas páginas Entrar / Registar. */
  function renderAuthBrand(el) {
    const b = DATA.brand;
    el.innerHTML = `
      <a href="index.html" aria-label="Voltar à página inicial" class="auth__logo">${logo({ variant: 'badge', height: 44 })}</a>
      <div class="auth__message">
        <p class="auth__quote">${b.tagline}</p>
        <p class="auth__desc">${b.description}</p>
      </div>
      <ul class="auth__points">
        <li>${icon('check', 18)} Encontra causas perto de ti</li>
        <li>${icon('check', 18)} Regista as tuas horas de voluntariado</li>
        <li>${icon('check', 18)} Liga-te a organizações da tua comunidade</li>
      </ul>`;
  }

  /** Preenche os dados do utilizador na barra superior do painel. */
  function renderDashboardUser() {
    const user = auth.user();
    if (!user) return;
    document.querySelectorAll('[data-user-avatar]').forEach((el) => (el.textContent = initials(user.name || 'KC')));
    document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = user.name));
    document.querySelectorAll('[data-user-role]').forEach((el) => {
      el.textContent = user.role === 'organizacao' ? 'Organização' : 'Voluntário';
    });
  }

  /* ------------------------------------------------------------------------
     Arranque
     ------------------------------------------------------------------------ */
  let pageInit = null;
  let renderedLoggedIn = false;

  /** Regista a função de arranque da página actual. */
  function page(fn) {
    pageInit = fn;
  }

  function boot() {
    if (redirecting) return;
    renderedLoggedIn = auth.isLoggedIn();

    const header = document.getElementById('site-header');
    if (header) renderHeader(header);

    const footer = document.getElementById('site-footer');
    if (footer) renderFooter(footer);

    const authBrand = document.getElementById('auth-brand');
    if (authBrand) renderAuthBrand(authBrand);

    renderDashboardUser();

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="logout"]')) auth.logout();
    });

    if (pageInit) pageInit();
    hydrateIcons();
  }

  // Os scripts usam "defer": todos já correram quando este evento dispara.
  document.addEventListener('DOMContentLoaded', boot);

  // Ao voltar atrás no histórico (cache do navegador), recarrega se a sessão
  // mudou entretanto — ex.: depois de terminar sessão, o painel não reaparece.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && auth.isLoggedIn() !== renderedLoggedIn) window.location.reload();
  });

  /* ------------------------------------------------------------------------
     API pública
     ------------------------------------------------------------------------ */
  window.KC = {
    data: DATA,
    page,
    icon,
    hydrateIcons,
    escapeHtml,
    formatDate,
    formatNumber,
    spotsLeft,
    initials,
    param,
    safeRedirect,
    getCategory,
    categoryTone,
    api,
    store,
    auth,
    logo,
    opportunityCard,
    statCard,
    renderNotFound,
    setFieldError,
    setLoading,
  };
})();
