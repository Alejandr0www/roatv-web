// Read public playlists as data. A listing is a candidate until the player decodes video.
const filmCatalog = (() => {
  const providers = [
    { id: 'macieles', name: 'Macieles', path: 'Macieles/Peliculas.m3u' },
    { id: 'peliculas-hd', name: 'Películas HD', path: 'Pablobusta/PELICULAS-HD' },
  ];
  const fold = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  // TMDB matches for ambiguous names and posters on the first page. No stream addresses here.
  const artworks = {
    186515217686975: [1273221, 'cAvdDPtiuVCauhjCwqK4EX2woHL.jpg'],
    56112357906309: [1226863, '79EVB4qhyfrdlMgT8GIRAikdzsQ.jpg'],
    153689719173461: [1237082, 'bBB0lLFkNcVMP5l8do6KiIvwZyi.jpg'],
    220734669472516: [1022787, '3se2wFVp9HITFMIjPOHmnyaMXjx.jpg'],
    125774356087253: [83533, 'coJkkPBDeBsYecxoqMnZm8TKlBL.jpg'],
    88600960489394: [1038392, 'mCzTN28knc7dNFFwBPyQ3MVXzU8.jpg'],
    263810550718193: [1022789, '4HEJdpcmTGm3BWWic31G4aCnuC6.jpg'],
    255538043912785: [872585, 's78yBMPTMkJr1uoLeMZa72fnn8w.jpg'],
    221781038880734: [638974, 'c1iiWZ55YhmuFqMabx2PiIGzXSZ.jpg'],
    119082323011923: [758323, 'kdknWP9bsQfS6I6aZQyJGBmhn2t.jpg'],
    180466861444619: [379686, '1BjZAcj4oGokaIGoMDWh6njWzVr.jpg'],
    155697040575875: [423108, 'k8HN29t4VxiOagq9jaVVwZJ6wIB.jpg'],
    108685137249635: [283566, 'x22zDi3C2JLpLrLhaZPMtfhS4K1.jpg'],
    189670474379311: [673174, 'bUi0xPSrxrL7xOD1bIE1RtnMWtn.jpg'],
    124361870826890: [714375, 'eodzsYZkDVDmG77m74DOIRMqma8.jpg'],
    82647032626197: [711715, 'zl2oCYmEB0iKWZIVQWOH5Ao5Mo4.jpg'],
    116546460890294: [741998, 'paryhRl64APzhImIGTkR2xDJPaL.jpg'],
    39842338776235: [594718, 'ffnScVI2qRV6dtF9AOULFshQEJ.jpg'],
    82304346256878: [681019, 're1jvwCceI74KSJ4dhKGl9RvbjY.jpg'],
    56506638025834: [575088, '72r3FJH0Lv7M52lRcIhDy5wwkin.jpg'],
    96775582866569: [575774, '8K0EpAAVI29ge1jJPys6SuqMq7R.jpg'],
    204063148891376: [726208, 'kB1jM3vsbkWBxLo4esCDvgrsZVj.jpg'],
    63153866565352: [660982, 'mIgILPxEii0zabjYx7aFlMZe531.jpg'],
    261101738998267: [661677, 'uSwCLbElGgz7HzWEHwnSfQtP2OC.jpg'],
    70050782997365: [541305, 'puTbQrgUjp6i0wXcDQFSxQhK4Ff.jpg'],
    119580891772623: [568768, 'pCkNgexaBjovYPDAQVOEN2lzXWS.jpg'],
    4650241816510: [508570, 'a8DMtkQBCA44tDNxapqsF99M6K0.jpg'],
    128340354775961: [676838, 'j14V3viuh0BUbR2upgn81V6tTdL.jpg'],
    206585500651625: [663124, '5fZGWJjStklNAbYfqrinkj9cv0G.jpg'],
    256791278317684: [594084, 'joSZjIzoXWqdtb2tRGlIlibscv8.jpg'],
    88154066891947: [636565, '9Iwt4GoRYP86z4dMGiR2ETKqJ0E.jpg'],
  };
  const byId = new Map();
  const lists = new Map();
  const statuses = new Map();
  const active = (p) => !read('muted', []).includes(p.id);

  function mediaUrl(line) {
    try {
      const u = new URL(line);
      if (u.username || u.password || u.port || u.search || u.hash || !/\.mp4$/i.test(u.pathname)) return;
      const archive = /^(?:(?:ia|dn)\d+\.[a-z]{2}\.)?archive\.org$/.test(u.hostname);
      if (archive && u.protocol === 'http:') u.protocol = 'https:';
      if (u.protocol !== 'https:') return;
      if (archive && /^\/(?:download|\d+\/items)\//.test(u.pathname)) return u.href;
      if (['hugh.cdn.rumble.cloud', '1a-1791.com'].includes(u.hostname) && u.pathname.startsWith('/video/'))
        return u.href;
      if (u.hostname === 'github.com' && u.pathname.includes('/releases/download/')) return u.href;
      if (
        ['content.jwplatform.com', 'cdn.jwplayer.com'].includes(u.hostname) &&
        u.pathname.startsWith('/videos/')
      )
        return u.href;
      if (
        /^objectstorage\.us-(phoenix|ashburn)-1\.oraclecloud\.com$/.test(u.hostname) &&
        /^\/n\/[^/]+\/b\//.test(u.pathname)
      )
        return u.href;
    } catch {}
  }
  function posterUrl(value) {
    try {
      const u = new URL(value);
      if (u.protocol !== 'https:' || u.username || u.password || u.port || value.length > 1300) return '';
      if (
        /^(?:m\.media-amazon\.com|pics\.filmaffinity\.com|image\.tmdb\.org|media\.themoviedb\.org|static\.wikia\.nocookie\.net|encrypted-tbn\d\.gstatic\.com|play-lh\.googleusercontent\.com|(?:es|mx)\.web\.img\d\.acsta\.net|i\.ytimg\.com|upload\.wikimedia\.org|i0\.wp\.com|i\.pinimg\.com|\d\.bp\.blogspot\.com|www\.ecartelera\.com)$/.test(
          u.hostname,
        )
      )
        return u.href;
    } catch {}
    return '';
  }
  // Stable route independent of the order of the playlists.
  function key(s) {
    let x = 0,
      y = 0;
    for (const ch of s) {
      x = (Math.imul(x, 31) + ch.charCodeAt(0)) >>> 0;
      y = (Math.imul(y, 131) + ch.charCodeAt(0)) & 0xffff;
    }
    return x * 65536 + y;
  }
  function parse(text, provider) {
    const rows = [];
    let desc = '';
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (line.startsWith('#EXTINF:')) {
        desc = line;
        continue;
      }
      if (!desc || !line || line.startsWith('#')) continue;
      const meta = desc;
      desc = '';
      const url = mediaUrl(line);
      if (!url) continue;
      const attr = (field) => meta.match(new RegExp(field + '="([^"]*)"', 'i'))?.[1]?.trim() || '';
      const group = fold(attr('group-title') || attr('roup-title'));
      if (provider.id === 'macieles' && group !== 'pelicula') continue;
      const name = attr('tvg-name') || meta.match(/"\s*,\s*(.+)$/)?.[1]?.trim();
      if (
        !name ||
        name.length > 170 ||
        /https?:|^data:|\b(?:xxx|hentai|concierto|episodio|capitulo)\b/i.test(name)
      )
        continue;
      const match = name.match(/(?:\s+|\()((?:19|20)\d\d)\)?\s*$/);
      const title = (match ? name.slice(0, match.index) : name).normalize('NFC').trim().replace(/\s+/g, ' ');
      const year = match?.[1] || '';
      const normalized = fold(title);
      if (!normalized) continue;
      const id = key(normalized + '|' + year);
      rows.push({ id, title, year, posterUrl: posterUrl(attr('tvg-logo')), url, provider });
    }
    return rows;
  }
  async function fetchList(p) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 18000);
    try {
      const r = await fetch('https://raw.githubusercontent.com/' + p.path + '/main/README.md', {
        signal: ctrl.signal,
        redirect: 'error',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!r.ok || Number(r.headers.get('content-length')) > 2500000) throw Error('list');
      const reader = r.body.getReader(),
        decoder = new TextDecoder();
      let size = 0,
        text = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 2500000) {
          ctrl.abort();
          throw Error('size');
        }
        text += decoder.decode(value, { stream: true });
      }
      const items = parse(text + decoder.decode(), p);
      if (!items.length) throw Error('empty');
      return items;
    } finally {
      clearTimeout(timer);
    }
  }
  function index(items) {
    for (const r of items) {
      if (!byId.has(r.id))
        byId.set(r.id, {
          media: {
            id: r.id,
            type: 'vod',
            title: r.title,
            releaseDate: r.year,
            posterUrl: artworks[r.id] ? 'https://image.tmdb.org/t/p/w342/' + artworks[r.id][1] : r.posterUrl,
            tmdbId: artworks[r.id]?.[0],
            edition: r.provider.name,
          },
          streams: [],
        });
      const item = byId.get(r.id);
      if (item.streams.some((s) => s.url === r.url)) continue;
      item.streams.push({
        url: r.url,
        sourceKey: r.provider.id + '-' + key(r.url),
        providerId: r.provider.id,
        providerName: r.provider.name,
        format: 'MP4',
        title: 'MP4',
        audioStatus: 'unverified',
        subtitles: [],
        catalog: true,
      });
    }
  }
  async function load() {
    const wanted = providers.filter(active);
    const results = await Promise.allSettled(
      wanted.map((p) => {
        if (!lists.has(p.id))
          lists.set(
            p.id,
            fetchList(p).catch((e) => {
              lists.delete(p.id);
              throw e;
            }),
          );
        return lists.get(p.id);
      }),
    );
    byId.clear();
    const failed = [];
    results.forEach((r, i) => (r.status === 'fulfilled' ? index(r.value) : failed.push(wanted[i].name)));
    const movies = [...byId.values()]
      .map((x) => x.media)
      .sort((a, b) => Number(b.releaseDate) - Number(a.releaseDate));
    return { movies, failed };
  }
  async function streams(m) {
    if (!byId.has(m.id)) await load();
    const streams = (byId.get(m.id)?.streams || []).filter((s) => active({ id: s.providerId }));
    const reports = providers
      .map((p) => ({ ...p, status: 'ok', count: streams.filter((s) => s.providerId === p.id).length }))
      .filter((p) => p.count);
    return {
      streams,
      providers: reports,
      message: streams.length ? '' : 'La lista no entregó este título. Revisa tus fuentes en Preferencias.',
    };
  }
  function setStatus(m, state) {
    if (!['vod', 'movie'].includes(m.type) || !['ready', 'empty'].includes(state)) return;
    statuses.set(m.type + ':' + m.id, state);
    document.querySelectorAll('[data-vod-id="' + m.type + ':' + m.id + '"]').forEach((b) => decorate(b, m));
  }
  function decorate(b, m) {
    b.dataset.vodId = m.type + ':' + m.id;
    const s = statuses.get(m.type + ':' + m.id);
    if (!s) return;
    b.querySelector('small').textContent = s === 'ready' ? '▶ Inicio comprobado' : 'No inició · Reintentar';
    b.dataset.check = s;
  }
  function view(container) {
    const input = el('input'),
      filters = el('div', 'actions'),
      notice = el('div', 'actions'),
      result = el('p', 'catalog-count');
    const grid = el('div', 'grid'),
      bottom = el('div', 'bottom');
    input.type = 'search';
    input.placeholder = 'Buscar en Cine gratis';
    input.ariaLabel = input.placeholder;
    input.maxLength = 100;
    result.setAttribute('role', 'status');
    let movies = [],
      source = '',
      order = '',
      matches = [],
      shown = 0;
    const options = providers.filter(active);
    if (directVod.active()) options.push(directVod.provider);
    options.push(...[recentVod.provider, recentVod.external].filter(recentVod.enabled));
    filters.append(
      input,
      menu(
        'Fuente de cine',
        [['', 'Todas las fuentes'], ...options.map((p) => [p.id, p.name])],
        source,
        (v) => {
          source = v;
          draw();
        },
      ),
      menu(
        'Orden de cine',
        [
          ['', 'Más recientes'],
          ['abc', 'Título A–Z'],
          ['tested', 'Probadas aquí'],
        ],
        order,
        (v) => {
          order = v;
          draw();
        },
      ),
    );
    container.append(filters, notice, result, grid, bottom);
    function next() {
      const batch = matches.slice(shown, shown + 30);
      batch.forEach((m) => grid.append(card(m)));
      shown += batch.length;
      result.textContent =
        shown + ' de ' + matches.length + ' títulos · La disponibilidad se comprueba al abrir cada video.';
      bottom.replaceChildren();
      if (shown < matches.length) bottom.append(button('Ver más', next));
      if (!matches.length)
        bottom.append(
          el(
            'p',
            '',
            order === 'tested'
              ? 'Aún no hay títulos comprobados en esta sesión con estos filtros.'
              : 'Sin coincidencias.',
          ),
        );
    }
    function draw() {
      const q = fold(input.value);
      matches = movies.filter(
        (m) =>
          (!source ||
            (m.type === 'vod'
              ? byId.get(m.id)?.streams.some((s) => s.providerId === source)
              : recentVod.isExternal(m)
                ? source === recentVod.external.id
                : recentVod.find(m.type, m.id)
                  ? source === recentVod.provider.id
                  : source === directVod.provider.id)) &&
          fold(m.title + ' ' + m.releaseDate).includes(q) &&
          (order !== 'tested' || statuses.get(m.type + ':' + m.id) === 'ready'),
      );
      if (order === 'abc') matches.sort((a, b) => a.title.localeCompare(b.title, 'es'));
      grid.replaceChildren();
      shown = 0;
      next();
    }
    input.oninput = draw;
    async function refresh() {
      notice.replaceChildren();
      movies = [...recentVod.movies(), ...(directVod.active() ? directVod.movies : [])];
      draw();
      result.textContent = 'Cargando catálogos…';
      const data = await load();
      if (!container.isConnected) return;
      if (data.failed.length)
        notice.append(
          el('small', '', 'Sin conexión con ' + data.failed.join(' y ')),
          button('Reintentar', refresh),
        );
      movies = [...recentVod.movies(), ...data.movies, ...(directVod.active() ? directVod.movies : [])].sort(
        (a, b) => Number(year(b)) - Number(year(a)),
      );
      draw();
    }
    refresh();
  }
  async function forMovie(m) {
    if (m.type !== 'movie' || !year(m)) return;
    if (!byId.size) await load();
    const hit =
      [...byId.values()].find((v) => v.media.tmdbId === Number(m.id)) ||
      byId.get(key(fold(m.title) + '|' + year(m)));
    if (hit && hit.streams.some((s) => active({ id: s.providerId }))) return hit.media;
  }
  return {
    providers,
    parse,
    load,
    streams,
    view,
    decorate,
    setStatus,
    forMovie,
    find: (id) => byId.get(Number(id))?.media,
  };
})();
