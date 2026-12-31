const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(require.resolve('../catalog.js'), 'utf8');
function setup() {
  const muted = [];
  const lists = {};
  const catalog = vm.runInNewContext(code + ';filmCatalog', {
    URL,
    AbortController,
    TextDecoder,
    setTimeout,
    clearTimeout,
    read: () => muted,
    year: (m) => m.releaseDate.slice(0, 4),
    fetch: async (url) =>
      new Response(lists[url.split('/')[3]] || '', { status: lists[url.split('/')[3]] ? 200 : 503 }),
  });
  return { catalog, lists, muted };
}
const film = (title, url, group = 'Película') =>
  '#EXTINF:-1 tvg-logo="https://image.tmdb.org/t/p/w342/a,b.jpg" group-title="' +
  group +
  '",' +
  title +
  '\r\n' +
  url +
  '\r\n';
const link = 'https://archive.org/download/example/one.mp4';
test('Lee listas con comas en la portada y el título, sin mezclar series ni conciertos', () => {
  const { catalog: c } = setup();
  const items = c.parse(
    film('Mi peli, parte 2 (2025)', link) +
      film('Capítulo', link, 'Series') +
      film('Evento', link, 'Concierto'),
    c.providers[0],
  );
  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'Mi peli, parte 2');
  assert.equal(items[0].year, '2025');
  assert.ok(items[0].posterUrl.endsWith('a,b.jpg'));
});
test('Descarta HTML, hosts arbitrarios, credenciales y enlaces privados', () => {
  const { catalog: c } = setup();
  const unsafe = [
    'javascript:alert(1)',
    'http://127.0.0.1/a.mp4',
    'https://unknown.example/a.mp4',
    link + '?token=private',
    link + '.html',
    link.replace('archive.org', 'user:pass@archive.org'),
  ];
  for (const url of unsafe) assert.equal(c.parse(film('Ejemplo', url), c.providers[0]).length, 0);
});
test('Conserva fuentes alternativas y diferencia nuevas versiones de la película', async () => {
  const { catalog: c, lists, muted } = setup();
  lists.Macieles = film('Pájaro (2025)', link) + film('Pajaro (2012)', link.replace('one', 'older'));
  lists.Pablobusta = film('Pajaro (2025)', link.replace('one', 'two'));
  const data = await c.load();
  assert.equal(data.movies.length, 2);
  const m = await c.forMovie({ type: 'movie', title: 'Pájaro', releaseDate: '2025-01-01' });
  assert.equal((await c.streams(m)).streams.length, 2);
  muted.push(c.providers[0].id);
  assert.equal((await c.streams(m)).streams.length, 1);
  assert.equal(await c.forMovie({ type: 'movie', title: 'Pajaro', releaseDate: '2024-01-01' }), undefined);
});
test('Una fuente caída no bloquea la otra y puede volver a consultarse', async () => {
  const { catalog: c, lists } = setup();
  lists.Macieles = film('Sur (2026)', link);
  const partial = await c.load();
  assert.equal(partial.failed.length, 1);
  assert.equal(partial.movies.length, 1);
  lists.Pablobusta = film('Norte (2023)', link.replace('one', 'north'));
  assert.equal((await c.load()).movies.length, 2);
});
