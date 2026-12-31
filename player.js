const $ = (selector) => document.querySelector(selector);
function button(label, action, style = '') {
  const el = document.createElement('button');
  el.textContent = label;
  el.className = style;
  el.onclick = action;
  return el;
}
function secure(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
  } catch {
    return '';
  }
}
function language(s) {
  if (s.providerId === 'dearbulut-vod') return s.reportedSpanish ? 1 : 0;
  const name = s.title || '';
  if (s.latinoReported || /latino|latam|es[-_]?(419|mx)|español lat/i.test(name)) return 2;
  return /español|castellano|spanish|\b(esp|spa)\b/i.test(name) ? 1 : 0;
}
// Prefer browser-friendly renditions, then alternate between independent hosts.
function orderedStreams(streams, previous) {
  const seen = new Set(),
    hosts = new Map();
  function score(s) {
    const compatible = ['MP4', 'HLS', 'WebM'].includes(s.format);
    const resolution = /720/.test(s.title) ? 10 : /1080/.test(s.title) ? 2 : /2160|4K/i.test(s.title) ? 0 : 1;
    return (
      language(s) * 1000 +
      (previous && s.sourceKey === previous ? 500 : 0) +
      (compatible ? 100 : s.format === 'MKV' ? 16 : 15) +
      resolution
    );
  }
  return streams
    .filter((s) => secure(s.url) || xuper.isLocal(s))
    .sort((a, b) => score(b) - score(a))
    .filter((s) => {
      if (seen.has(s.url)) return false;
      seen.add(s.url);
      return true;
    })
    .map((s) => {
      const id = new URL(s.url).hostname;
      const n = hosts.get(id) || 0;
      hosts.set(id, n + 1);
      return { s, rank: score(s) - Math.min(40, n * 4) };
    })
    .sort((a, b) => b.rank - a.rank)
    .map((x) => x.s);
}
let session;
function playSession({ title, load, position = 0, save, refresh, preview, previous, played }) {
  session?.dispose();
  const player = $('#player'),
    status = $('#status'),
    screen = $('#screen');
  let checking = !!preview,
    prepared = false,
    disposed = false,
    resume,
    attempts = 0;
  const knownFailures = new Set();
  let renewed = false;
  function feedback(state, text) {
    if (checking && !disposed) preview(state, text);
  }
  const instance = (session = {
    dispose() {
      if (disposed) return;
      disposed = true;
      request?.abort();
      reset();
      $('#sources').replaceChildren();
      next.onclick = retry.onclick = start.onclick = null;
      player.hidden = true;
      player.classList.remove('checking');
      if (session === instance) session = null;
    },
    watch(restart) {
      if (disposed || !resume) return;
      checking = false;
      player.inert = false;
      player.classList.remove('checking');
      openPlayer();
      resume(restart);
    },
    retry: () => search(),
  });
  const next = $('#next'),
    retry = $('#retry'),
    start = $('#start');
  let sources = [],
    tried = new Set(),
    stop,
    request;
  $('#now').textContent = title;
  $('#back').onclick = goBack;
  instance.refresh = refresh;
  player.hidden = false;
  player.classList.toggle('checking', checking);
  player.inert = checking;
  if (!checking) openPlayer();
  function reset() {
    stop?.();
    prepared = false;
    resume = null;
    stop = null;
    start.hidden = true;
    $('#tracks').replaceChildren();
    screen.replaceChildren();
  }
  function message(text) {
    status.textContent = text;
    feedback('checking', text);
  }
  function advance() {
    const i = sources.findIndex((_, index) => !tried.has(index));
    if (checking && i >= 0 && attempts >= 30) {
      reset();
      attempts = 0;
      instance.more = advance;
      feedback('more', 'Las primeras opciones fallaron. Quedan más servidores por comprobar.');
      return;
    }
    if (i >= 0) {
      if (checking && sources[i].format !== 'HLS' && !navigator.connection?.saveData) {
        const batch = sources
          .map((s, k) => k)
          .filter(
            (k) =>
              !tried.has(k) && sources[k].format !== 'HLS' && language(sources[k]) === language(sources[i]),
          )
          .slice(0, 3);
        if (batch.length > 1) return probeGroup(batch);
      }
      return attempt(i);
    }
    if (checking && !renewed && sources.length) {
      renewed = true;
      return search(true);
    }
    reset();
    next.hidden = true;
    retry.hidden = false;
    message('Ninguna fuente pudo continuar. Prueba otra opción en la ficha.');
    if (checking)
      feedback('empty', 'Se encontraron enlaces, pero ninguno inició el video en este navegador.');
    else retry.focus();
  }
  // Reuse the first advancing media element. Cancel slower requests, preserving
  // untested candidates as backups. The probe never writes to watch history.
  function probeGroup(indices) {
    reset();
    const probes = new Map();
    stop = () => {
      for (const cancel of probes.values()) cancel();
      probes.clear();
    };
    message(
      'Comprobando vídeo · ' +
        (tried.size + 1) +
        '–' +
        (tried.size + indices.length) +
        ' de ' +
        sources.length,
    );
    for (const i of indices) {
      const v = document.createElement('video');
      v.muted = v.playsInline = true;
      v.preload = 'metadata';
      screen.append(v);
      const timer = setTimeout(() => finish(false), sources[i].catalog ? 75000 : 14000);
      function cancel(keep = false) {
        clearTimeout(timer);
        v.onerror = v.ontimeupdate = null;
        v.pause();
        if (!keep) {
          v.removeAttribute('src');
          v.load();
          v.remove();
        }
      }
      probes.set(i, cancel);
      function finish(ok, needsGesture = false) {
        if (!probes.has(i)) return;
        probes.delete(i);
        cancel(ok);
        if (ok) return attempt(i, v);
        if (needsGesture) return attempt(i);
        tried.add(i);
        attempts++;
        knownFailures.add(i);
        $('#sources').children[i].dataset.state = 'Falló';
        if (!probes.size) advance();
      }
      v.onerror = () => finish(false);
      v.ontimeupdate = () => {
        if (!v.paused && v.readyState >= 2 && v.videoWidth && v.currentTime >= 0.35)
          finish(!Number.isFinite(v.duration) || v.duration >= 20);
      };
      v.src = sources[i].url;
      v.play().catch((e) => finish(false, e.name === 'NotAllowedError'));
    }
  }
  function attempt(i, verified) {
    reset();
    attempts++;
    tried.add(i);
    retry.hidden = true;
    next.hidden = tried.size >= sources.length;
    const s = sources[i];
    const choice = $('#sources').children[i];
    for (const b of $('#sources').children) b.removeAttribute('aria-current');
    choice.setAttribute('aria-current', 'true');
    choice.dataset.state = 'Probando';
    message('Probando ' + s.providerName + ' · ' + tried.size + ' de ' + sources.length);
    const video = verified || document.createElement('video');
    video.controls = video.playsInline = true;
    video.muted = checking;
    video.preload = 'metadata';
    screen.append(video);
    let active = true,
      timer,
      hls,
      started = false,
      playing = false,
      initial = 0,
      lastSaved = -1;
    function persist(force) {
      if (checking || !started || video.seeking || !Number.isFinite(video.duration)) return;
      position = video.currentTime;
      if (force || Math.abs(position - lastSaved) >= 5) {
        lastSaved = position;
        save?.(position, video.duration, s);
      }
    }
    stop = () => {
      active = false;
      clearTimeout(timer);
      persist(true);
      if (!knownFailures.has(i)) choice.dataset.state = started ? 'Probada' : 'Sin verificar';
      hls?.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
    function failed() {
      if (!active) return;
      knownFailures.add(i);
      choice.dataset.state = video.error?.code === 4 ? 'Formato o acceso incompatible' : 'Falló';
      advance();
    }
    function watchdog() {
      clearTimeout(timer);
      if (!video.ended && !document.hidden)
        timer = setTimeout(
          failed,
          s.catalog || s.providerId === 'dearbulut-vod' ? 75000 : started ? 20000 : 15000,
        );
    }
    function begin() {
      if (!active) return;
      start.hidden = true;
      watchdog();
      video.play().catch((err) => {
        if (!active) return;
        if (err.name === 'AbortError') {
          if (!started) watchdog();
          return;
        }
        if (err.name !== 'NotAllowedError') return failed();
        clearTimeout(timer);
        message('Pulsa Iniciar para reproducir en este dispositivo.');
        start.hidden = false;
        if (checking) feedback('gesture', 'Tu navegador necesita un clic para iniciar el vídeo.');
        else start.focus();
      });
    }
    resume = (restart) => {
      if (!active) return;
      if (restart) position = 0;
      if (prepared) hls?.startLoad(position);
      video.muted = false;
      if (Number.isFinite(video.duration)) video.currentTime = position < video.duration - 2 ? position : 0;
      started = false;
      prepared = false;
      begin();
    };
    start.onclick = begin;
    // A mobile browser can suspend a muted preview when it is off screen.
    // Keep a real user gesture available without claiming playback succeeded.
    const offerStart = setTimeout(() => {
      if (checking && active && !prepared && (s.catalog || s.providerId === 'dearbulut-vod')) {
        feedback('gesture', 'Este servidor tarda en responder. Puedes probar el video manualmente.');
      }
    }, 9000);
    const release = stop;
    stop = () => {
      clearTimeout(offerStart);
      release();
    };
    video.onerror = failed;
    video.onloadedmetadata = () => {
      if (
        active &&
        !checking &&
        !started &&
        position > 0 &&
        position < video.duration - 2 &&
        isFinite(video.duration)
      ) {
        video.currentTime = position;
      }
    };
    video.onplaying = () => {
      if (!active) return;
      playing = true;
      start.hidden = true;
      initial = video.currentTime;
      watchdog();
    };
    function markReady() {
      prepared = true;
      clearTimeout(timer);
      video.pause();
      hls?.stopLoad();
      choice.dataset.state = 'Inicio verificado';
      const lang =
        s.providerId === 'dearbulut-vod'
          ? s.title
          : ['Idioma sin confirmar', 'Español indicado', 'Latino indicado'][language(s)];
      feedback('ready', 'Inicio verificado · ' + s.providerName + ' · ' + lang);
    }
    video.ontimeupdate = () => {
      if (!active || !playing || video.paused || video.seeking || video.readyState < 2) return;
      if (video.currentTime <= initial + 0.1 || video.videoWidth === 0) return;
      initial = video.currentTime;
      if (checking) {
        // Require advancing decoded video. Do not save any progress during the test.
        if (prepared || video.currentTime < 0.35) return;
        if (Number.isFinite(video.duration) && video.duration < 20) return failed();
        markReady();
        return;
      }
      if (!started) {
        started = true;
        played?.();
        choice.dataset.state = 'En reproducción';
        message('Reproduciendo · ' + s.providerName);
      }
      watchdog();
      persist(false);
    };
    video.onpause = () => {
      if (!active || video.error || prepared || checking) return;
      playing = false;
      clearTimeout(timer);
      persist(true);
      if (!video.ended) message('En pausa · ' + s.providerName);
    };
    video.onplay = () => {
      if (!active) return;
      if (started) message('Reproduciendo · ' + s.providerName);
      watchdog();
    };
    video.onended = () => {
      if (!active) return;
      if (checking) return failed();
      clearTimeout(timer);
      message('Reproducción terminada');
      persist(true);
    };
    const visibility = () => {
      if (prepared) return;
      if (document.hidden) clearTimeout(timer);
      else if (!video.paused || (!started && start.hidden)) watchdog();
    };
    document.addEventListener('visibilitychange', visibility);
    const dispose = stop;
    stop = () => {
      document.removeEventListener('visibilitychange', visibility);
      dispose();
    };
    // Load WebVTT independently so a subtitle CORS failure cannot block video.
    const subtitleUrls = [];
    const subtitles = new AbortController();
    const cleanup = stop;
    stop = () => {
      cleanup();
      subtitles.abort();
      subtitleUrls.forEach((url) => URL.revokeObjectURL(url));
    };
    for (const sub of (s.subtitles || []).slice(0, 10)) {
      if (!secure(sub.url)) continue;
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = sub.lang;
      track.srclang = sub.lang || 'und';
      fetch(sub.url, { signal: subtitles.signal, credentials: 'omit' })
        .then((r) => (r.ok ? r.text() : ''))
        .then((text) => {
          if (!active || !text.trimStart().startsWith('WEBVTT')) return;
          const url = URL.createObjectURL(new Blob([text], { type: 'text/vtt' }));
          subtitleUrls.push(url);
          track.src = url;
          video.append(track);
        })
        .catch(() => {});
    }
    if (verified) return markReady();
    if (
      s.format === 'HLS' &&
      !video.canPlayType('application/vnd.apple.mpegurl') &&
      window.Hls?.isSupported()
    ) {
      hls = new Hls({ maxBufferLength: 30, autoStartLoad: true });
      hls.on(Hls.Events.ERROR, (_, info) => {
        if (info.fatal) failed();
      });
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!active) return;
        const audio = hls.audioTracks;
        const preferred = audio.findIndex((a) => language({ title: a.lang + ' ' + a.name }) === 2);
        const spanish = audio.findIndex((a) => /^es|^spa/i.test(a.lang) || language({ title: a.name }));
        const selected = preferred < 0 ? spanish : preferred;
        if (selected >= 0) hls.audioTrack = selected;
        function menu(name, labels, index, change) {
          if (labels.length < 2) return;
          const el = document.createElement('select');
          el.ariaLabel = name;
          labels.forEach((label, i) => el.add(new Option(name + ' · ' + label, i)));
          el.selectedIndex = Math.max(0, index);
          el.onchange = () => change(el.selectedIndex);
          $('#tracks').append(el);
        }
        menu(
          'Audio',
          audio.map((a) => a.name || a.lang),
          hls.audioTrack,
          (i) => (hls.audioTrack = i),
        );
        menu(
          'Calidad',
          ['Auto', ...hls.levels.map((l) => l.height + 'p')],
          0,
          (i) => (hls.currentLevel = i - 1),
        );
        menu(
          'Subtítulos',
          ['Sin subtítulos', ...hls.subtitleTracks.map((t) => t.name)],
          0,
          (i) => (hls.subtitleTrack = i - 1),
        );
        begin();
      });
      watchdog();
      hls.loadSource(s.url);
      hls.attachMedia(video);
    } else {
      video.src = s.url;
      begin();
    }
  }
  async function search(renew = false) {
    if (!renew) renewed = false;
    const stale = new Set(renew ? sources.map((s) => s.url) : []);
    request?.abort();
    reset();
    knownFailures.clear();
    attempts = 0;
    tried.clear();
    next.hidden = retry.hidden = true;
    $('#sources').replaceChildren();
    $('#report').textContent = '';
    message(renew ? 'Buscando enlaces nuevos…' : 'Consultando fuentes…');
    request = new AbortController();
    const { signal } = request;
    try {
      const data = await load(signal, renew);
      if (signal.aborted || disposed) return;
      sources = orderedStreams(
        data.streams.filter((s) => !stale.has(s.url)),
        previous,
      );
      const reports = (data.providers || []).map(
        (p) =>
          p.name +
          ' · ' +
          {
            ok: p.count + (p.count === 1 ? ' enlace encontrado' : ' enlaces encontrados'),
            unavailable: 'sin respuesta',
            nomatch: 'sin coincidencia exacta',
            empty:
              p.restrictions?.external && !p.restrictions?.torrent
                ? 'solo enlaces externos'
                : 'sin enlaces web',
            unsupported: 'no compatible',
          }[p.status],
      );
      $('#report').textContent =
        reports.join('   /   ') + (reports.length ? '   ·   El idioma lo indica la fuente.' : '');
      if (checking) instance.report?.(reports);
      sources.forEach((s, i) => {
        const lang = ['Idioma sin confirmar', 'Español', 'Latino'][language(s)];
        const label =
          s.providerId === 'dearbulut-vod'
            ? [s.providerName, s.title, s.format]
            : [s.providerName, lang, s.title || s.format];
        const b = button(label.join(' · '), () => attempt(i), 'choice');
        b.dataset.state = 'Sin verificar';
        $('#sources').append(b);
      });
      if (sources.length) advance();
      else {
        message(data.message || 'Sin enlaces compatibles con la web. Revisa dónde verla en la ficha.');
        retry.hidden = false;
        feedback(
          'empty',
          data.message ||
            (renew
              ? 'Se encontraron enlaces, pero ninguno inició el video en este navegador.'
              : 'Sin enlaces de vídeo para este navegador.'),
        );
      }
    } catch {
      if (signal.aborted) return;
      message('No se pudieron consultar las fuentes.');
      feedback('empty', status.textContent);
      retry.hidden = false;
    }
  }
  next.onclick = advance;
  retry.onclick = () => search();
  search();
  return instance;
}
