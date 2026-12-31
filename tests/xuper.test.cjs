const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = fs.readFileSync(require.resolve('../xuper.js'), 'utf8');
const movie = { title: 'La prueba', id: 101, type: 'movie', releaseDate: '2026-01-01' };
const other = { streams: [{ providerId: 'other' }], providers: [] };
const sample = { id: 'vod1', title: movie.title, year: 2026, type: 'movie' };
const path = 'http://127.0.0.1:8911/media/abc/stream.mp4';

function setup({ enabled = true, items = [sample], proxyPath = path, offline = false } = {}) {
  const requests = [];
  async function fetch(url, options) {
    assert.equal(url.origin, 'http://127.0.0.1:8910');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    requests.push([url.pathname, Object.fromEntries(url.searchParams)]);
    if (offline) throw Error();
    const payload = {
      '/ping': { port: 8910, proxy: 8911 },
      '/search': { items },
      '/detail': url.searchParams.get('contentId') === 's2'
        ? { episodes: [{ id: 'ep5', number: 5 }] }
        : { seasons: [{ number: 2, id: 's2' }] },
      '/resolve': { proxyPath },
    }[url.pathname];
    return Response.json({ returnValue: true, ...payload });
  }
  const api = vm.runInNewContext(src + '\nxuper', {
    URL, URLSearchParams, AbortController, setTimeout, clearTimeout, fetch, read: () => enabled,
  });
  const load = (m = movie, query = {}, remote = Promise.resolve(other)) =>
    api.combine(remote, m, query, new AbortController().signal);
  return { api, requests, load };
}

test('sin activación nunca contacta al equipo local', async () => {
  const { load, requests } = setup({ enabled: false });
  assert.equal(await load(), other);
  assert.equal(requests.length, 0);
});
test('solo acepta objetos de vídeo creados por la conexión local', async () => {
  const { load, api } = setup();
  const { streams } = await load();
  assert.equal(streams[0].format, 'MP4');
  assert.ok(api.isLocal(streams[0]));
  assert.ok(!api.isLocal({ ...streams[0] }));
  assert.equal(streams[1], other.streams[0]);
});
test('sin coincidencia única no resuelve un título equivocado', async () => {
  for (const items of [[{ ...sample, year: 1998 }], [sample, { ...sample, id: 'other' }]]) {
    const { load, requests } = setup({ items });
    assert.equal((await load()).providers[0].status, 'nomatch');
    assert.equal(requests.length, 2);
  }
});
test('respeta temporada y episodio, incluso si falla la API remota', async () => {
  const { load, requests } = setup({
    items: [{ ...sample, type: 'teleplay' }], proxyPath: path.replace('.mp4', '.m3u8'),
  });
  const result = await load({ ...movie, type: 'tv' }, { season: 2, episode: 5 }, Promise.reject(Error()));
  assert.deepEqual(requests.at(-1), ['/resolve', { contentId: 'ep5', seriesContentId: 's2' }]);
  assert.equal(result.streams[0].format, 'HLS');
});
test('un fallo o una respuesta fuera del servicio conserva las otras fuentes', async () => {
  for (const opts of [{ offline: true }, { proxyPath: 'http://127.0.0.1:8911/admin' },
    { proxyPath: path.replace('127.0.0.1', 'example.org') }, { proxyPath: path + '?key=1' }]) {
    const { streams } = await setup(opts).load();
    assert.equal(streams.length, 1);
    assert.equal(streams[0], other.streams[0]);
  }
});
