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
  const name = s.title || '';
  if (s.latinoReported || /latino|latam|es[-_]?(419|mx)|español lat/i.test(name)) return 2;
  return /español|castellano|spanish|\b(esp|spa)\b/i.test(name) ? 1 : 0;
}
function priority(s) {
  const resolution = /2160|4k|uhd/i.test(s.title)
    ? 3
    : /1080/i.test(s.title)
      ? 2
      : /720/i.test(s.title)
        ? 1
        : 0;
  return language(s) * 10 + (['MP4', 'HLS'].includes(s.format) ? 4 : 0) + resolution;
}

function playSession({ title, load, position = 0, save, refresh }) {
  const dialog = $('#player'),
    status = $('#status'),
    screen = $('#screen');
  const next = $('#next'),
    retry = $('#retry'),
    start = $('#start');
  let sources = [],
    tried = new Set(),
    stop,
    request;
  $('#now').textContent = title;
  $('#back').onclick = () => dialog.close();
  dialog.onclose = () => {
    request?.abort();
    reset();
    $('#sources').replaceChildren();
    next.onclick = retry.onclick = start.onclick = null;
    dialog.onclose = null;
    refresh?.();
  };
  function reset() {
    stop?.();
    stop = null;
    start.hidden = true;
    $('#tracks').replaceChildren();
    screen.replaceChildren();
  }
  function message(text) {
    status.textContent = text;
  }
  function advance() {
    const i = sources.findIndex((_, index) => !tried.has(index));
    if (i >= 0) return attempt(i);
    reset();
    next.hidden = true;
    retry.hidden = false;
    message('Ninguna fuente pudo continuar. Prueba otra opción en la ficha.');
    retry.focus();
  }
  function attempt(i) {
    reset();
    tried.add(i);
    retry.hidden = true;
    next.hidden = tried.size >= sources.length;
    const s = sources[i];
    const choice = $('#sources').children[i];
    for (const b of $('#sources').children) b.removeAttribute('aria-current');
    choice.setAttribute('aria-current', 'true');
    choice.dataset.state = 'Probando';
    message('Probando ' + s.providerName + ' · ' + (i + 1) + ' de ' + sources.length);
    const video = document.createElement('video');
    video.controls = video.playsInline = true;
    screen.append(video);
    let active = true,
      timer,
      hls,
      started = false,
      playing = false,
      initial = 0,
      lastSaved = -1;
    function persist(force) {
      if (!started || video.seeking || !Number.isFinite(video.duration)) return;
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
      if (choice.dataset.state !== 'Falló') choice.dataset.state = started ? 'Probada' : 'Sin verificar';
      hls?.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
    function failed() {
      if (!active) return;
      choice.dataset.state = 'Falló';
      advance();
    }
    function watchdog() {
      clearTimeout(timer);
      if (!video.ended && !document.hidden) timer = setTimeout(failed, started ? 20000 : 15000);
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
        start.focus();
      });
    }
    start.onclick = begin;
    video.onerror = failed;
    video.onloadedmetadata = () => {
      if (active && !started && position > 0 && position < video.duration - 2 && isFinite(video.duration)) {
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
    video.ontimeupdate = () => {
      if (!active || !playing || video.paused || video.seeking || video.readyState < 2) return;
      if (video.currentTime <= initial + 0.1 || video.videoWidth === 0) return;
      initial = video.currentTime;
      if (!started) {
        started = true;
        choice.dataset.state = 'En reproducción';
        message('Reproduciendo · ' + s.providerName);
      }
      watchdog();
      persist(false);
    };
    video.onpause = () => {
      if (!active || video.error) return;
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
      clearTimeout(timer);
      message('Reproducción terminada');
      persist(true);
    };
    const visibility = () => {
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
  async function search() {
    reset();
    tried.clear();
    next.hidden = retry.hidden = true;
    $('#sources').replaceChildren();
    $('#report').textContent = '';
    message('Consultando fuentes…');
    request = new AbortController();
    const { signal } = request;
    try {
      const data = await load(signal);
      if (signal.aborted || !dialog.open) return;
      const seen = new Set();
      sources = data.streams
        .filter((s) => secure(s.url))
        .sort((a, b) => priority(b) - priority(a))
        .filter((s) => {
          if (seen.has(s.url)) return false;
          seen.add(s.url);
          return true;
        });
      const reports = (data.providers || []).map(
        (p) =>
          p.name +
          ' · ' +
          {
            ok: p.count + ' enlaces',
            unavailable: 'sin respuesta',
            empty: 'sin enlaces web',
            unsupported: 'no compatible',
          }[p.status],
      );
      $('#report').textContent =
        reports.join('   /   ') + (reports.length ? '   ·   El idioma lo indica la fuente.' : '');
      sources.forEach((s, i) => {
        const lang = ['Idioma sin confirmar', 'Español', 'Latino'][language(s)];
        const b = button([s.providerName, lang, s.title || s.format].join(' · '), () => attempt(i), 'choice');
        b.dataset.state = 'Sin verificar';
        $('#sources').append(b);
      });
      if (sources.length) advance();
      else {
        message(data.message || 'Sin enlaces compatibles con la web. Revisa dónde verla en la ficha.');
        retry.hidden = false;
      }
    } catch {
      if (signal.aborted) return;
      message('No se pudieron consultar las fuentes.');
      retry.hidden = false;
    }
  }
  next.onclick = advance;
  retry.onclick = search;
  dialog.showModal();
  search();
}
