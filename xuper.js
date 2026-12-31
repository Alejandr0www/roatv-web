// Client of Xuper Hydra's local HTTP service. No portal credentials or remote JS.
// Only the user's explicit connection in Preferences can enable loopback requests.
const xuper = (() => {
  const base = 'http://127.0.0.1:8910';
  const localMedia = new WeakSet();
  const enabled = () => read('xuperHydra', false) === true;
  const id = (value) => /^[a-z0-9_-]{1,100}$/i.test(String(value ?? '')) ? String(value) : '';
  const fold = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  async function call(method, params, signal) {
    const url = new URL('/' + method, base);
    url.search = new URLSearchParams(params);
    const response = await fetch(url, {
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal,
    });
    if (!response.ok) throw Error('offline');
    const body = await response.json();
    if (body?.returnValue !== true) throw Error('invalid');
    return body;
  }

  async function ping(signal) {
    const data = await call('ping', {}, signal);
    if (Number(data.port) !== 8910 || !Object.hasOwn(data, 'proxy')) throw Error('service');
  }

  function match(items, m) {
    const title = fold(m.title);
    const year = String(m.releaseDate || '').slice(0, 4);
    const candidates = items.filter(item => {
      if (!id(item?.id)) return false;
      const series = ['tv', 'teleplay', 'series'].includes(item.type) || item.kind === 'serie' ||
        /serie/.test(fold(item.category)) || Number(item.volumeCount) > 1;
      if (series !== (m.type === 'tv')) return false;
      if (item.tmdbId || item.tmdb_id) return String(item.tmdbId || item.tmdb_id) === String(m.id);
      const sourceYear = String(item.year || item.releaseDate || '').slice(0, 4);
      if (!title || !/^\d{4}$/.test(year) || sourceYear !== year) return false;
      return [item.title, item.name, item.alias].some(s => {
        const name = fold(s);
        return name === title || name === title + ' ' + year ||
          (series && name.replace(/ (temporada|season|t) ?1$/, '') === title);
      });
    });
    const exact = candidates.find(i => i.tmdbId || i.tmdb_id);
    return exact || (candidates.length === 1 ? candidates[0] : null);
  }

  async function episodeIds(item, season, episode, signal) {
    let parent = id(item.id);
    let detail = await call('detail', { contentId: parent }, signal);
    const seasons = Array.isArray(detail.seasons) ? detail.seasons : [];
    if (seasons.length) {
      const selected = seasons.find(s => Number(s.number) === season);
      if (!id(selected?.id)) return null;
      if (id(selected.id) !== parent) {
        parent = id(selected.id);
        detail = await call('detail', { contentId: parent }, signal);
      }
    } else if (Number(item.seasonNumber || 1) !== season) return null;
    const eps = Array.isArray(detail.episodes) ? detail.episodes : [];
    const contentId = id(eps.find(e => Number(e.number) === episode)?.id);
    return contentId ? { contentId, seriesContentId: parent } : null;
  }

  function asStream(data, ids) {
    // Only media paths issued by the local service, never a raw upstream URL.
    if (!data.proxyPath) return null;
    const url = new URL(data.proxyPath);
    if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || Number(url.port) < 1024 ||
        url.username || url.password || url.hash || url.search ||
        !/^\/media\/[a-zA-Z0-9_-]+\/stream\.(mp4|m3u8)$/.test(url.pathname)) return null;
    const format = url.pathname.endsWith('.m3u8') ? 'HLS' : 'MP4';
    const stream = {
      url: url.href, providerId: 'xuper-local', providerName: 'Xuper', format,
      title: 'Hydra · ' + format, subtitles: [], audioStatus: 'unverified',
      sourceKey: ['xuper', ids.seriesContentId || 'movie', ids.contentId].join(':'),
    };
    localMedia.add(stream);
    return stream;
  }

  async function lookup(m, params, signal) {
    const abort = new AbortController();
    const stop = () => abort.abort();
    if (signal.aborted) stop();
    signal.addEventListener('abort', stop, { once: true });
    const timer = setTimeout(stop, 10500);
    const report = (status, stream) => ({
      providers: [{ id: 'xuper-local', name: 'Xuper', status, count: stream ? 1 : 0 }],
      streams: stream ? [stream] : [],
    });
    try {
      const local = abort.signal;
      await ping(local);
      const results = await call('search', { value: m.title, pageNum: 1 }, local);
      const item = match(results.items, m);
      if (!item) return report('nomatch');
      const ids = m.type === 'movie' ? { contentId: id(item.id) } :
        await episodeIds(item, Number(params.season), Number(params.episode), local);
      if (!ids) return report('nomatch');
      const stream = asStream(await call('resolve', ids, local), ids);
      return stream ? report('ok', stream) : report('unsupported');
    } catch {
      return report('unavailable');
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
    }
  }

  async function combine(remote, m, params, signal) {
    if (!enabled()) return remote;
    const [data, local] = await Promise.all([
      remote.catch(() => ({ streams: [], providers: [], message: 'Las otras fuentes no respondieron.' })),
      lookup(m, params, signal),
    ]);
    return {
      streams: [...local.streams, ...data.streams],
      providers: [...local.providers, ...data.providers],
      message: data.message,
    };
  }

  function settings() {
    const panel = el('section', 'hydra');
    const heading = el('h3', '', 'Xuper Hydra');
    const label = el('span');
    label.setAttribute('role', 'status');
    const action = button('', connect);
    const remove = button('Desconectar', () => {
      store('xuperHydra', false);
      sync('Desconectado');
    });
    const controls = el('div', 'actions');
    controls.append(action, remove, label);
    panel.append(heading, el('p', '',
      'Requiere el servicio local de Xuper Hydra en este equipo (127.0.0.1, puerto 8910). Al conectar, RoaTV le enviará los títulos que abras para buscar películas y episodios.'), controls);
    function sync(message) {
      action.textContent = enabled() ? 'Comprobar conexión' : 'Conectar Xuper';
      remove.hidden = !enabled();
      label.textContent = message;
      label.dataset.ok = String(enabled() && message === 'Servicio conectado');
    }
    async function connect() {
      action.disabled = remove.disabled = true;
      label.textContent = 'Comprobando el servicio local…';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        await ping(controller.signal);
        if (!panel.isConnected) return;
        store('xuperHydra', true);
        sync(enabled() ? 'Servicio conectado' : 'No se pudo guardar la preferencia.');
      } catch {
        sync('Sin conexión. Comprueba que Hydra esté activo y que el navegador permita el acceso local.');
      } finally {
        clearTimeout(timer);
        action.disabled = remove.disabled = false;
      }
    }
    sync(enabled() ? 'Activado en este dispositivo' : 'Desconectado');
    return panel;
  }

  return { settings, combine, isLocal: stream => localMedia.has(stream) };
})();
