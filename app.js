const main = $('main'),
  detail = $('#detail');
const api = 'https://roatv-api.onrender.com/api';
function read(key, fallback) {
  try {
    for (const prefix of ['roatv2.', 'flutter.roa.', 'roa.']) {
      let v = localStorage.getItem(prefix + key);
      if (v == null) continue;
      for (let n = 0; n < 2 && typeof v === 'string'; n++) {
        try {
          v = JSON.parse(v);
        } catch {
          break;
        }
      }
      if (Array.isArray(fallback) && !Array.isArray(v)) continue;
      if (prefix !== 'roatv2.' && key === 'history') v.reverse();
      return v ?? fallback;
    }
  } catch {}
  return fallback;
}
function store(key, value) {
  try {
    localStorage.setItem('roatv2.' + key, JSON.stringify(value));
  } catch {
    $('footer').textContent = 'El navegador bloqueó el guardado en este dispositivo.';
  }
}
let region = read('region', 'PE'),
  favorites = read('favorites', []),
  records = read('history', []),
  channels = read('channels', []);
let route;
const identity = (m) => m.type + ':' + m.id;
const same = (a, b) => identity(a) === identity(b);
const year = (m) => (m.releaseDate || '').slice(0, 4);
const episodeLabel = (r) => (r?.season ? 'T' + r.season + ' · E' + r.episode : '');
const clock = (t) =>
  [Math.floor(t / 3600), Math.floor(t / 60) % 60, Math.floor(t) % 60]
    .map((v) => ('0' + v).slice(-2))
    .join(':');
async function get(path, params = {}, signal) {
  const u = new URL(api + path);
  u.search = new URLSearchParams(path.startsWith('/tmdb/') ? { region, ...params } : params);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 95000);
  signal?.addEventListener('abort', () => controller.abort(), { once: true });
  try {
    const response = await fetch(u, {
      signal: controller.signal,
      cache: path.startsWith('/playback/') ? 'no-store' : 'default',
    });
    const data = await response.json();
    if (!response.ok && !data.streams) throw Error('Servicio no disponible');
    return data;
  } finally {
    clearTimeout(timeout);
  }
}
function el(tag, cls = '', text = '') {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
}
function poster(url, cls = '') {
  const img = el('img', cls);
  img.alt = '';
  img.loading = cls === 'cover' ? 'eager' : 'lazy';
  img.onerror = () => img.remove();
  if (secure(url)) img.src = url;
  else img.hidden = true;
  return img;
}
function menu(label, values, value, action) {
  const select = el('select');
  select.ariaLabel = label;
  for (const [id, name] of values) select.add(new Option(name, id));
  select.value = value;
  select.onchange = () => action(select.value);
  return select;
}
function wait(parent) {
  const note = el('p', 'loading', 'Cargando…');
  parent.replaceChildren(note);
  setTimeout(() => {
    if (note.isConnected) note.textContent = 'La API está iniciando. Puede tardar un minuto…';
  }, 5500);
}
function error(parent, action) {
  parent.replaceChildren(el('p', '', 'No se pudo cargar esta sección.'), button('Reintentar', action));
}
function favorite(m) {
  const saved = () => favorites.some((f) => same(m, f));
  const update = () => {
    b.dataset.media = identity(m);
    b.textContent = saved() ? '✓ En mi lista' : '＋ Mi lista';
    b.setAttribute('aria-pressed', saved());
  };
  const b = button('', () => {
    favorites = saved() ? favorites.filter((f) => !same(m, f)) : [m, ...favorites];
    store('favorites', favorites);
    update();
    if (!detail.hidden) detail.dataset.refresh = 'true';
  });
  update();
  return b;
}
function card(m, record, rank) {
  const b = button('', () => showDetail(m, record), 'card');
  const frame = el('div', 'frame');
  if (m.type === 'vod') {
    const fallback = el('span', 'poster-label', m.title);
    fallback.style.setProperty('--poster-hue', String(m.id % 360));
    fallback.setAttribute('aria-hidden', 'true');
    frame.append(fallback);
  }
  frame.append(poster(m.posterUrl));
  if (rank) frame.append(el('b', 'rank', rank));
  if (record) {
    const meter = el('progress');
    meter.max = record.duration;
    meter.value = record.position;
    frame.append(meter);
  }
  const meta = record
    ? [episodeLabel(record), clock(record.position)]
    : [year(m), m.edition || (m.type === 'movie' ? 'Película' : 'Serie')];
  b.append(frame, el('strong', '', m.title), el('small', '', meta.filter(Boolean).join(' · ')));
  if (m.type === 'vod' || m.edition) filmCatalog.decorate(b, m);
  return b;
}
function row(target, label, items, mode = '') {
  if (!items.length) return target.replaceChildren();
  const track = el('div', 'rail');
  const head = el('div', 'rowHead');
  head.append(el('h2', '', label));
  for (const delta of [-1, 1]) {
    const b = button(
      delta < 0 ? '‹' : '›',
      () => track.scrollBy({ left: delta * track.clientWidth * 0.83, behavior: 'smooth' }),
      'arrow',
    );
    b.ariaLabel = (delta < 0 ? 'Anterior · ' : 'Siguiente · ') + label;
    head.append(b);
  }
  items.forEach((item, i) =>
    track.append(mode === 'history' ? card(item.media, item) : card(item, null, mode === 'rank' ? i + 1 : 0)),
  );
  target.replaceChildren(head, track);
}
function hero(target, items, index = 0) {
  const m = items[index];
  if (!m) return;
  const panel = el('div', 'heroText');
  const meta = [
    year(m),
    m.rating ? '★ ' + Number(m.rating).toFixed(1) : '',
    m.type === 'movie' ? 'Película' : 'Serie',
  ].filter(Boolean);
  const controls = el('div', 'actions');
  controls.append(
    button('Ver ficha', () => showDetail(m), 'primary'),
    favorite(m),
  );
  panel.append(
    el('b', 'eyebrow', 'EN TENDENCIA   /   ' + String(index + 1).padStart(2, '0')),
    el('h1', '', m.title),
    el('strong', 'meta', meta.join('   ·   ')),
    el('p', '', m.overview),
    controls,
  );
  const dots = el('div', 'dots');
  items.forEach((_, i) => {
    const b = button(
      '',
      () => {
        hero(target, items, i);
        target.querySelector('.active').focus({ preventScroll: true });
      },
      i === index ? 'active' : '',
    );
    b.ariaLabel = 'Destacar ' + items[i].title;
    dots.append(b);
  });
  target.replaceChildren(poster(m.backdropUrl || m.posterUrl, 'cover'), panel, dots);
}
function home() {
  const heroBox = el('div', 'hero'),
    trends = el('section'),
    resume = el('section', 'resume');
  main.append(heroBox, resume, trends);
  row(resume, 'Seguir viendo', records, 'history');
  function shelf(type, sort, label, box = el('section')) {
    if (!box.isConnected) main.append(box);
    async function load() {
      wait(box);
      try {
        const { results } = await get('/tmdb/catalog', { type, sort });
        if (!box.isConnected) return;
        if (box === trends) {
          hero(heroBox, results.slice(0, 5));
          row(box, label, results.slice(0, 10), 'rank');
        } else row(box, label, results);
      } catch {
        error(box, load);
      }
    }
    load();
  }
  shelf('movie', 'trending', 'Top 10 de la semana', trends);
  const free = el('section');
  main.append(free);
  function freeShelf(items) {
    if (!free.isConnected || !items.length) return;
    row(free, 'Cine gratis', items);
    const link = el('a', 'external', 'Ver todo');
    link.href = '#gratis';
    free.querySelector('.rowHead h2').after(link);
  }
  const local = [...recentVod.movies(), ...(directVod.active() ? directVod.movies : [])];
  freeShelf(local);
  filmCatalog.load().then(({ movies }) => {
    if (movies.length) freeShelf([...local.slice(0, 5), ...movies.slice(0, 12), ...local.slice(5, 8)]);
  });
  shelf('movie', 'recent', 'Estrenos de los últimos 120 días');
  shelf('tv', 'trending', 'Series en tendencia');
  shelf('movie', 'top_rated', 'Las mejor valoradas');
}
function browse(search) {
  let type = route === 'series' ? 'tv' : 'movie',
    sort = 'popular',
    genre = '',
    provider = '',
    query = '',
    version = 0;
  const filters = el('div', 'actions'),
    grid = el('div', 'grid'),
    bottom = el('div', 'bottom');
  const input = el('input');
  input.placeholder = 'Busca por título';
  input.type = 'search';
  input.maxLength = 120;
  let timer;
  input.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      query = input.value.trim();
      load();
    }, 350);
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      clearTimeout(timer);
      query = input.value.trim();
      load();
    }
  };
  async function load(page = 1) {
    const check = ++version;
    if (page === 1) grid.replaceChildren();
    wait(bottom);
    if (search && !query) return bottom.replaceChildren();
    try {
      const { results, totalPages } = await get('/tmdb/catalog', {
        query,
        type,
        sort,
        genre,
        provider,
        page,
      });
      if (check !== version) return;
      results.forEach((m) => grid.append(card(m)));
      bottom.replaceChildren();
      if (!grid.children.length) bottom.append(el('p', '', 'Sin coincidencias con estos filtros.'));
      if (page < totalPages) bottom.append(button('Ver más', () => load(page + 1)));
    } catch {
      if (check === version) error(bottom, () => load(page));
    }
  }
  if (search)
    filters.append(
      input,
      menu(
        'Tipo',
        [
          ['movie', 'Películas'],
          ['tv', 'Series'],
        ],
        type,
        (v) => {
          type = v;
          load();
        },
      ),
    );
  else {
    filters.append(
      menu(
        'Orden',
        [
          ['popular', 'Populares'],
          ['recent', 'Estrenos'],
          ['top_rated', 'Mejor valoradas'],
          ['trending', 'Tendencias'],
        ],
        sort,
        (v) => {
          sort = v;
          load();
        },
      ),
    );
    for (const key of ['genres', 'providers']) {
      const label = key === 'genres' ? 'Géneros' : 'Plataformas';
      get('/tmdb/' + key, { type })
        .then((data) => {
          const values = (data.genres || data.results).map((x) => [x.id, x.name]);
          filters.append(
            menu(label, [['', label], ...values], '', (v) => {
              if (key === 'genres') genre = v;
              else provider = v;
              load();
            }),
          );
        })
        .catch(() => filters.append(el('small', '', label + ' sin conexión')));
    }
  }
  main.append(filters, grid, bottom);
  if (search) input.focus();
  load();
}
let returnFocus,
  savedScroll = 0,
  detailFocus,
  detailScroll = 0,
  activeItem,
  reopen;
history.scrollRestoration = 'manual';
function showDetail(m, record) {
  const path = '#ficha/' + m.type + '/' + m.id;
  history.pushState({ from: location.hash || '#inicio', media: m, record }, '', path);
  mountDetail(m, record);
}
function goBack() {
  if (history.state?.from) history.back();
  else location.replace('#inicio');
}
function openPlayer() {
  detailScroll = scrollY;
  detailFocus = document.activeElement;
  history.pushState(
    { from: location.hash || '#inicio' },
    '',
    '#ver/' + (activeItem ? identity(activeItem).replace(':', '/') : 'tv'),
  );
  main.hidden = detail.hidden = $('header').hidden = $('footer').hidden = true;
  window.scrollTo(0, 0);
  $('#back').focus({ preventScroll: true });
}
function openEmbeddedPlayer(title, frame) {
  session?.dispose();
  const player = $('#player');
  const screen = $('#screen');
  const status = $('#status');
  $('#now').textContent = title;
  $('#back').onclick = goBack;
  $('#sources').replaceChildren();
  $('#tracks').replaceChildren();
  $('#report').textContent = '';
  for (const id of ['#start', '#next', '#retry']) $(id).hidden = true;
  player.hidden = false;
  player.inert = false;
  player.classList.remove('checking');
  status.textContent = 'OK Video · Pulsa ▶ dentro del reproductor. Puede tardar en cargar.';
  session = {
    dispose() {
      screen.replaceChildren();
      player.hidden = true;
      status.textContent = '';
      session = null;
    },
  };
  openPlayer();
  screen.replaceChildren(frame);
}
function mountDetail(m, record) {
  if (!main.hidden) {
    returnFocus = document.activeElement;
    savedScroll = scrollY;
  }
  main.hidden = true;
  activeItem = m;
  detail.hidden = false;
  const pane = el('article'),
    close = button('‹  Volver', goBack, 'close');
  detail.dataset.refresh = '';
  detail.replaceChildren(pane);
  window.scrollTo(0, 0);
  document.title = m.title + ' · RoaTV';
  const previous = record || records.find((r) => same(r.media, m));
  let season = previous?.season,
    episode = previous?.episode;
  function matching(r) {
    return same(r.media, m) && (m.type === 'movie' || (season === r.season && episode === r.episode));
  }
  const body = el('div', 'body'),
    extras = el('div'),
    selectors = el('div', 'actions'),
    actions = el('div', 'actions');
  const info = el('p', 'availability'),
    report = el('small', 'report');
  info.setAttribute('role', 'status');
  let state = 'loading';
  const play = button(
    '',
    () => {
      if (state === 'empty') return check();
      if (state === 'more') return session?.more();
      session?.watch(false);
    },
    'primary',
  );
  function update() {
    const point = records.find(matching);
    const names = {
      loading: 'Consultando fuentes…',
      checking: 'Comprobando vídeo…',
      empty: 'Volver a comprobar',
      more: 'Probar más servidores',
      gesture: 'Probar vídeo',
    };
    play.textContent =
      state === 'ready'
        ? point
          ? '▶︎  Continuar en ' + clock(point.position)
          : '▶︎  Reproducir'
        : names[state];
    play.disabled = ['loading', 'checking'].includes(state);
    if (!play.isConnected) actions.replaceChildren(play, favorite(m));
    while (actions.children.length > 2) actions.lastChild.remove();
    if (point) {
      if (state === 'ready') actions.append(button('Desde el inicio', () => session?.watch(true)));
      actions.append(
        button(
          'Quitar del historial',
          () => {
            records = records.filter((r) => !matching(r));
            store('history', records);
            detail.dataset.refresh = 'true';
            update();
          },
          'quiet',
        ),
      );
    }
  }
  function check() {
    if (!pane.isConnected || detail.hidden) return;
    session?.dispose();
    state = 'loading';
    report.textContent = '';
    info.textContent = '';
    update();
    if (m.type === 'tv' && !episode) {
      play.hidden = true;
      return;
    }
    play.hidden = false;
    const point = records.find(matching);
    const suffix = episodeLabel({ season, episode });
    const current = playSession({
      title: m.title + '  ' + suffix,
      position: point?.position,
      previous: point?.sourceKey,
      played() {
        filmCatalog.setStatus(m, 'ready');
      },
      preview(next, text) {
        state = next;
        filmCatalog.setStatus(m, next);
        info.textContent = text;
        info.dataset.state = next;
        update();
      },
      load: async (signal, renew) => {
        if (m.type === 'vod') return filmCatalog.streams(m);
        if (directVod.find(m.type, m.id)) return directVod.load(m);
        if (!renew) {
          const direct = recentVod.load(m);
          if (direct) return direct;
        }
        const match = await filmCatalog.forMovie(m);
        if (signal.aborted) throw Error('cancelled');
        if (match && !renew) return filmCatalog.streams(match);
        const params = season ? { season, episode } : {};
        if (renew) params.transport = 'web';
        const remote = get('/playback/' + m.type + '/' + m.id + '/streams', params, signal);
        const data = await xuper.combine(remote, m, params, signal);
        const muted = read('muted', []);
        const providers = data.providers.filter((p) => !muted.includes(p.id));
        return {
          ...data,
          providers,
          streams: data.streams.filter((s) => !muted.includes(s.providerId)),
          message:
            !providers.length && muted.length ? 'Revisa las fuentes activas en Preferencias.' : data.message,
        };
      },
      save(position, duration, source) {
        if (position < 5 && position < duration - 2) return;
        records = records.filter((r) => !matching(r));
        if (position < duration - 15)
          records.unshift({
            media: m,
            position: Math.floor(position),
            duration: Math.floor(duration),
            season,
            episode,
            providerId: source.providerId,
            sourceKey: source.sourceKey,
          });
        records = records.slice(0, 50);
        store('history', records);
        detail.dataset.refresh = 'true';
      },
      refresh: check,
    });
    current.report = (lines) => {
      report.textContent = lines.join('   /   ');
    };
    reopen = check;
  }
  pane.append(poster(m.backdropUrl || m.posterUrl, 'cover'), close, body);
  close.focus({ preventScroll: true });
  body.append(
    el(
      'b',
      'eyebrow',
      m.type === 'vod'
        ? 'CINE GRATIS · ' + m.edition
        : directVod.find(m.type, m.id)
          ? 'CINE GRATIS · ' + directVod.find(m.type, m.id).edition
          : m.type === 'movie'
            ? 'PELÍCULA'
            : 'SERIE',
    ),
    el('h1', '', m.title),
    el('p', 'meta', [year(m), episodeLabel(previous)].filter(Boolean).join(' · ')),
    el('p', 'summary', m.overview),
    selectors,
    actions,
    info,
    report,
    extras,
  );
  if (m.type === 'vod') {
    check();
    if (m.tmdbId) {
      get('/tmdb/detail/movie/' + m.tmdbId)
        .then((d) => {
          if (!pane.isConnected || detail.hidden) return;
          pane.querySelector('.summary').textContent = d.overview || '';
          pane.querySelector('.meta').textContent = [
            year(m),
            ...(d.genres || []).map((g) => g.name),
            d.runtime ? d.runtime + ' min' : '',
          ]
            .filter(Boolean)
            .join(' · ');
          if (secure(d.backdropUrl)) {
            const cover = poster(d.backdropUrl, 'cover');
            cover.onload = () => pane.querySelector('.cover')?.replaceWith(cover);
          }
        })
        .catch(() => {});
    }
    return;
  }
  if (recentVod.isExternal(m)) {
    const externalPlay = button(
      '▶ Probar en OK Video',
      () => {
        const frame = recentVod.embed(m);
        if (frame) openEmbeddedPlayer(m.title, frame);
      },
      'primary',
    );
    const internalPlay = button('Buscar otras fuentes', () => {
      internalPlay.remove();
      check();
    });
    const option = el('div', 'actions');
    option.append(externalPlay, internalPlay);
    const note = el(
      'small',
      'report',
      'Reproductor externo · 2 h 30 min · Idioma y versión sin confirmar. El progreso se gestiona fuera de RoaTV.',
    );
    actions.before(option, note);
    actions.append(favorite(m));
    reopen = () => externalPlay.focus({ preventScroll: true });
  } else if (m.type === 'movie') check();
  async function load() {
    wait(extras);
    try {
      const d = m.offers && m.genres ? m : await get('/tmdb/detail/' + m.type + '/' + m.id);
      if (!pane.isConnected || detail.hidden) return;
      pane.querySelector('.meta').textContent = [
        year(m),
        ...(d.genres || []).map((x) => x.name),
        d.runtime ? d.runtime + ' min' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      if (m.type === 'tv' && d.seasons?.length) {
        if (!d.seasons.some((s) => s.number === season)) season = d.seasons[0].number;
        const seasonMenu = menu(
          'Temporada',
          d.seasons.map((s) => [s.number, s.name]),
          season,
          (v) => {
            season = Number(v);
            episode = null;
            episodes();
          },
        );
        let serial = 0;
        async function episodes() {
          const wanted = episode,
            id = ++serial;
          episode = null;
          check();
          const list = el('div');
          selectors.replaceChildren(seasonMenu, list);
          wait(list);
          try {
            const data = await get('/tmdb/tv/' + m.id + '/season/' + season);
            if (id !== serial) return;
            episode = data.episodes.find((e) => e.number === wanted)?.number || data.episodes[0]?.number;
            list.replaceChildren(
              episode
                ? menu(
                    'Episodio',
                    data.episodes.map((e) => [e.number, e.number + '. ' + e.title]),
                    episode,
                    (v) => {
                      episode = Number(v);
                      check();
                    },
                  )
                : el('small', '', 'Sin episodios'),
            );
            check();
          } catch {
            error(list, episodes);
          }
        }
        episodes();
      }
      if (m.type === 'tv' && !d.seasons?.length)
        selectors.replaceChildren(el('small', '', 'Sin episodios publicados.'));
      extras.replaceChildren(el('h3', '', 'En otras plataformas · ' + region));
      const kinds = {
        flatrate: 'Suscripción',
        free: 'Gratis',
        ads: 'Con anuncios',
        rent: 'Alquiler',
        buy: 'Compra',
      };
      const offers = d.offers || d.providers.map((p) => ({ ...p, kind: 'flatrate' }));
      for (const [kind, label] of Object.entries(kinds)) {
        const names = offers.filter((p) => p.kind === kind).map((p) => p.name);
        if (names.length) extras.append(el('p', 'offer', label + ' · ' + names.join(', ')));
      }
      if (!offers.length && !secure(d.availabilityUrl)) return extras.replaceChildren();
      if (secure(d.availabilityUrl)) {
        const a = el('a', 'external', 'Ver plataformas en TMDB ↗');
        a.href = d.availabilityUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        extras.append(a);
      }
      extras.append(
        el('small', '', 'Información de JustWatch. Cada plataforma gestiona su acceso y sus precios.'),
      );
    } catch {
      error(extras, load);
    }
  }
  load();
}
async function live(box) {
  wait(box);
  try {
    const data = await get('/live');
    const list = el('div', 'channels');
    data.results.sort((a, b) => Number(channels.includes(b.id)) - Number(channels.includes(a.id)));
    for (const c of data.results) {
      const tile = el('div', 'channel'),
        saved = channels.includes(c.id);
      const play = button('▶︎   ' + c.name, () =>
        playSession({
          title: c.name,
          load: async (signal) => {
            const item = (await get('/live', {}, signal)).results.find((x) => x.id === c.id);
            return {
              streams: item ? [{ providerName: c.name, url: item.url, format: 'HLS', title: c.name }] : [],
            };
          },
        }),
      );
      const fav = button(saved ? '★' : '☆', () => {
        channels = saved ? channels.filter((id) => id !== c.id) : [c.id, ...channels];
        store('channels', channels);
        live(box);
      });
      fav.ariaLabel = 'Favorito · ' + c.name;
      tile.append(play, fav, el('small', '', c.category + ' · ' + c.country));
      list.append(tile);
    }
    if (!data.results.length) list.append(el('p', '', 'Sin canales disponibles en este momento.'));
    box.replaceChildren(list, el('small', '', data.attribution));
  } catch {
    error(box, () => live(box));
  }
}
function settings() {
  const box = el('section');
  const countries = {
    PE: 'Perú',
    CO: 'Colombia',
    MX: 'México',
    AR: 'Argentina',
    CL: 'Chile',
    EC: 'Ecuador',
    ES: 'España',
    US: 'Estados Unidos',
    BO: 'Bolivia',
    UY: 'Uruguay',
    VE: 'Venezuela',
    CR: 'Costa Rica',
  };
  if (!countries[region]) countries[region] = region;
  main.append(
    el('h2', '', 'Región del catálogo'),
    menu('Región', Object.entries(countries), region, (v) => {
      region = v;
      store('region', region);
      $('#country').textContent = region;
    }),
    el('h2', '', 'Fuentes configuradas'),
    box,
    xuper.settings(),
    el(
      'p',
      '',
      'Se prioriza el audio marcado como latino, seguido del español. La disponibilidad depende de cada título y del navegador.',
    ),
    el(
      'p',
      '',
      'Usa las flechas para navegar, Enter para elegir y Esc para volver. Las listas y el progreso se guardan en este dispositivo.',
    ),
  );
  box.className = 'actions';
  function addProvider(provider) {
    const b = button('', () => {
      const muted = read('muted', []);
      store(
        'muted',
        muted.includes(provider.id) ? muted.filter((id) => id !== provider.id) : [...muted, provider.id],
      );
      sync();
    });
    function sync() {
      const active = !read('muted', []).includes(provider.id);
      b.setAttribute('aria-pressed', active);
      b.textContent = provider.name + ' · ' + (active ? 'Activa' : 'Desactivada');
    }
    sync();
    box.append(b);
  }
  filmCatalog.providers.forEach(addProvider);
  addProvider(directVod.provider);
  addProvider(recentVod.provider);
  addProvider(recentVod.external);
  get('/playback/providers')
    .then((d) => d.providers.forEach(addProvider))
    .catch(() => box.append(el('small', '', 'No se pudieron consultar las demás fuentes.')));
}
function render() {
  const names = {
    peliculas: 'Películas',
    series: 'Series',
    tv: 'TV en vivo',
    lista: 'Mi lista',
    buscar: 'Buscar',
    ajustes: 'Preferencias',
    gratis: 'Cine gratis',
  };
  const requested = location.hash.slice(1);
  route = Object.hasOwn(names, requested) ? requested : 'inicio';
  $('#country').textContent = region;
  document
    .querySelectorAll('header a')
    .forEach((a) => a.classList.toggle('selected', a.hash === '#' + route));
  main.className = route;
  main.replaceChildren();
  if (route === 'inicio') return home();
  main.append(el('h1', '', names[route]));
  if (route === 'ajustes') return settings();
  if (route === 'gratis') {
    const box = el('section', 'free-catalog');
    main.append(box);
    filmCatalog.view(box);
    return;
  }
  if (route === 'tv') {
    const box = el('div');
    main.append(box);
    return live(box);
  }
  if (route === 'lista') {
    const resume = el('section', 'resume'),
      grid = el('div', 'grid');
    row(resume, 'Seguir viendo', records, 'history');
    favorites.forEach((m) => grid.append(card(m)));
    main.append(resume, el('h2', '', 'Favoritos'), grid);
    if (!favorites.length)
      main.append(el('p', '', 'Usa «＋ Mi lista» en una ficha para guardar tus favoritos.'));
    return;
  }
  browse(route === 'buscar');
}
function refreshList() {
  if (!detail.dataset.refresh) return;
  if (route === 'lista') render();
  if (route === 'inicio') {
    row($('.resume'), 'Seguir viendo', records, 'history');
    const b = $('.heroText [aria-pressed]');
    if (
      b &&
      b.getAttribute('aria-pressed') !== String(favorites.some((m) => identity(m) === b.dataset.media))
    ) {
      const saved = b.getAttribute('aria-pressed') === 'false';
      b.setAttribute('aria-pressed', saved);
      b.textContent = saved ? '✓ En mi lista' : '＋ Mi lista';
    }
  }
}
let navigation = 0;
async function navigate() {
  const serial = ++navigation;
  const playerOpen = $('header').hidden;
  session?.dispose();
  $('header').hidden = $('footer').hidden = false;
  const match = location.hash.match(/^#(?:ficha|ver)\/(movie|tv|vod)\/(\d+)$/);
  if (match) {
    const [, type, id] = match;
    if (location.hash.startsWith('#ver/'))
      history.replaceState({ from: '#inicio' }, '', '#ficha/' + type + '/' + id);
    if (playerOpen && activeItem?.type === type && String(activeItem.id) === id) {
      detail.hidden = false;
      reopen?.();
      window.scrollTo(0, detailScroll);
      (detailFocus?.disabled ? $('.close') : detailFocus)?.focus({ preventScroll: true });
      return;
    }
    if (!main.children.length) route = null;
    const local = recentVod.find(type, id) || directVod.find(type, id);
    if (local) return mountDetail(local, history.state?.record);
    if (history.state?.media) return mountDetail(history.state.media, history.state.record);
    main.hidden = true;
    detail.hidden = false;
    wait(detail);
    try {
      if (type === 'vod') {
        await filmCatalog.load();
        if (serial !== navigation) return;
        const entry = filmCatalog.find(id);
        if (!entry) {
          const all = el('a', 'external', 'Ir a Cine gratis');
          all.href = '#gratis';
          detail.replaceChildren(
            el('p', '', 'Este título no está en las fuentes activas.'),
            all,
            button('Reintentar', navigate),
          );
          return;
        }
        return mountDetail(entry);
      }
      const m = await get('/tmdb/detail/' + type + '/' + id);
      if (serial === navigation) mountDetail(m);
    } catch {
      if (serial === navigation)
        detail.replaceChildren(button('‹ Volver', goBack), button('Reintentar', navigate));
    }
    return;
  }
  document.title = 'RoaTV · Cine y series';
  const restore = activeItem && (location.hash.slice(1) || 'inicio') === route;
  activeItem = reopen = null;
  detail.hidden = true;
  detail.replaceChildren();
  main.hidden = false;
  if (restore) {
    refreshList();
    window.scrollTo(0, savedScroll);
    returnFocus?.focus({ preventScroll: true });
  } else {
    if (location.hash === '#ver/tv') history.replaceState(null, '', '#tv');
    window.scrollTo(0, 0);
    render();
  }
}
window.onhashchange = navigate;
document.addEventListener('keydown', (event) => {
  const key = event.key,
    current = document.activeElement;
  const dialog = $('header').hidden ? $('#player') : null;
  if (
    ['Escape', 'GoBack', 'BrowserBack'].includes(key) ||
    (key === 'Backspace' && current.tagName !== 'INPUT')
  ) {
    if (document.fullscreenElement) return;
    event.preventDefault();
    if (dialog || !detail.hidden) goBack();
    else location.hash = 'inicio';
    return;
  }
  if (!key.startsWith('Arrow') || (current.matches('input,video') && !['ArrowDown', 'ArrowUp'].includes(key)))
    return;
  if (current.matches('select') && ['ArrowDown', 'ArrowUp'].includes(key)) return;
  event.preventDefault();
  const all = [...(dialog || document).querySelectorAll('a,button:not(:disabled),select,video,input')].filter(
    (e) => e.getClientRects().length,
  );
  if (!all.includes(current)) return all[0]?.focus();
  const center = (e) => {
    const b = e.getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const [x, y] = center(current);
  const vertical = ['ArrowDown', 'ArrowUp'].includes(key),
    sign = ['ArrowLeft', 'ArrowUp'].includes(key) ? -1 : 1;
  let best = Infinity,
    next;
  for (const e of all) {
    const [a, b] = center(e);
    const distance = (vertical ? b - y : a - x) * sign,
      cross = Math.abs(vertical ? a - x : b - y);
    if (distance < 5 || (!vertical && cross > Math.max(60, current.clientHeight * 0.5))) continue;
    if (vertical && (a < 0 || a > innerWidth)) continue;
    const cost = distance + cross * 2;
    if (cost < best) {
      best = cost;
      next = e;
    }
  }
  if (next) {
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
});
navigate();
