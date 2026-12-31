const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const muted = [];
  const catalog = vm.runInNewContext(fs.readFileSync(require.resolve('../vod.js'), 'utf8') + ';recentVod', {
    read: () => muted,
    document: {
      createElement: (tag) => ({
        tag,
        setAttribute(key, value) {
          this[key] = value;
        },
      }),
    },
  });
  return { catalog, muted };
}

test('Las fichas nuevas se resuelven por película, sin exponer enlaces en el historial', () => {
  const { catalog, muted } = setup();
  const movies = catalog.movies().filter((m) => !catalog.isExternal(m));
  assert.ok(movies.length >= 16);
  assert.equal(new Set(movies.map((m) => m.id)).size, movies.length);
  for (const m of movies) {
    assert.equal(m.url, undefined);
    assert.equal(catalog.find('tv', m.id), undefined);
    const s = catalog.load(m).streams[0];
    assert.match(s.url, /^https:\/\/[^@?#]+\.mp4$/i);
    assert.equal(s.audioStatus, 'unverified');
  }
  muted.push(catalog.provider.id);
  assert.equal(catalog.load(movies[0]), undefined);
  assert.equal(catalog.find('movie', movies[0].id), undefined);
});

test('El reproductor externo solo se abre para la ficha elegida y respeta Preferencias', () => {
  const { catalog, muted } = setup();
  const m = catalog.find('movie', 1300968);
  assert.ok(catalog.isExternal(m));
  assert.equal(catalog.load(m), undefined);
  assert.equal(catalog.embed({ ...m, id: 1 }), undefined);
  assert.equal(catalog.embed({ ...m, type: 'tv' }), undefined);
  const f = catalog.embed({ ...m, url: 'https://example.org' });
  assert.match(f.src, /^https:\/\/ok\.ru\/videoembed\/\d+$/);
  assert.doesNotMatch(f.sandbox, /allow-popups|allow-top-navigation/);
  muted.push(catalog.external.id);
  assert.equal(catalog.embed(m), undefined);
  assert.equal(catalog.find('movie', m.id), undefined);
});
