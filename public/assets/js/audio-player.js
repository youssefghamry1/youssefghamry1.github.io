(function () {
  var host = document.getElementById('article-audio');
  if (!host) return;
  var slug = host.getAttribute('data-article');
  if (!slug) return;
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  var isAr = lang.indexOf('ar') === 0;

  var T = {
    listen: isAr ? 'استمع إلى المقال' : 'Listen to this article',
    play: isAr ? 'تشغيل التسجيل' : 'Play narration',
    pause: isAr ? 'إيقاف مؤقت' : 'Pause narration',
    seek: isAr ? 'التنقل داخل التسجيل' : 'Seek within the narration',
    loading: isAr ? 'جارٍ التحميل' : 'Loading'
  };

  // MP3s live at /audio in the repo and are served by jsDelivr so the Pages
  // build artifact stays small. The manifest stays in the published tree.
  var AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/youssefghamry1/youssefghamry1.github.io@main/audio/';
  // Fallback: jsDelivr can 403 briefly while it warms a fresh commit, and its
  // size check is unhappy with very large repos. Raw GitHub serves the same
  // bytes with audio/mpeg and supports range requests.
  var AUDIO_FALLBACK = 'https://raw.githubusercontent.com/youssefghamry1/youssefghamry1.github.io/main/audio/';

  var styled = false;
  function injectStyles() {
    if (styled || document.getElementById('ap-audio-styles')) return;
    styled = true;
    var css = ''
      + '.ap-range{-webkit-appearance:none;appearance:none;background:transparent;height:18px;width:100%;margin:0;cursor:pointer;}'
      + '.ap-range::-webkit-slider-runnable-track{height:4px;border-radius:9999px;background:linear-gradient(to right,#C6A15B var(--ap-pct,0%),#123024 var(--ap-pct,0%));}'
      + '.ap-range::-moz-range-track{height:4px;border-radius:9999px;background:#123024;}'
      + '.ap-range::-moz-range-progress{height:4px;border-radius:9999px;background:#C6A15B;}'
      + '.ap-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:12px;height:12px;margin-top:-4px;border-radius:9999px;background:#E5C78B;border:1px solid #050806;box-shadow:0 0 0 1px rgba(198,161,91,.6);}'
      + '.ap-range::-moz-range-thumb{width:12px;height:12px;border:1px solid #050806;border-radius:9999px;background:#E5C78B;}'
      + '.ap-range:focus-visible{outline:none;box-shadow:0 0 0 2px #E5C78B;border-radius:9999px;}'
      + '.ap-time{font-variant-numeric:tabular-nums;}';
    var el = document.createElement('style');
    el.id = 'ap-audio-styles';
    el.textContent = css;
    document.head.appendChild(el);
  }

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  var MANIFEST_URL = isAr ? '/assets/audio/manifest-ar.json' : '/assets/audio/manifest.json';

  fetch(MANIFEST_URL, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (m) {
      if (!m || !m.articles || !m.articles[slug]) return;
      build(m.articles[slug]);
    })
    .catch(function () {});

  function build(file) {
    injectStyles();
    var wrap = document.createElement('div');
    wrap.className = 'p-4 rounded-2xl border border-[#C6A15B]/40 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4';
    wrap.style.backgroundColor = '#07130D';

    var label = document.createElement('div');
    label.className = 'text-xs font-bold uppercase tracking-widest text-[#E5C78B] shrink-0';
    label.textContent = T.listen;

    var controls = document.createElement('div');
    controls.className = 'flex items-center gap-3 flex-1 min-w-0';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', T.play);
    btn.setAttribute('aria-pressed', 'false');
    btn.className = 'shrink-0 w-10 h-10 rounded-full border border-[#C6A15B]/70 bg-[#07130D] text-[#E5C78B] flex items-center justify-center hover:bg-[#0B1F16] hover:border-[#E5C78B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C78B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050806] transition-colors cursor-pointer';
    var iconPlay = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor"/></svg>';
    var iconPause = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
    btn.innerHTML = iconPlay;

    var track = document.createElement('input');
    track.type = 'range';
    track.min = '0';
    track.max = '100';
    track.step = '0.1';
    track.value = '0';
    track.setAttribute('aria-label', T.seek);
    track.className = 'ap-range flex-1 min-w-0';

    var time = document.createElement('div');
    time.className = 'ap-time shrink-0 font-mono text-[11px] text-slate-300';
    time.setAttribute('dir', 'ltr');
    time.textContent = '0:00 / 0:00';

    var audio = document.createElement('audio');
    audio.preload = 'none';
    audio.src = AUDIO_BASE + file;
    audio.setAttribute('aria-hidden', 'true');
    audio.tabIndex = -1;

    controls.appendChild(btn);
    controls.appendChild(track);
    controls.appendChild(time);
    wrap.appendChild(label);
    wrap.appendChild(controls);
    wrap.appendChild(audio);
    host.appendChild(wrap);
    host.hidden = false;

    function paint() {
      var d = audio.duration;
      var c = audio.currentTime;
      time.textContent = fmt(c) + ' / ' + fmt(d);
      if (isFinite(d) && d > 0) {
        track.value = String((c / d) * 100);
      }
      track.style.setProperty('--ap-pct', track.value + '%');
      var playing = !audio.paused && !audio.ended;
      btn.innerHTML = playing ? iconPause : iconPlay;
      btn.setAttribute('aria-label', playing ? T.pause : T.play);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }

    btn.addEventListener('click', function () {
      if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        audio.pause();
      }
    });

    track.addEventListener('input', function () {
      var d = audio.duration;
      if (isFinite(d) && d > 0) {
        audio.currentTime = (parseFloat(track.value) / 100) * d;
        paint();
      }
    });

    audio.addEventListener('loadedmetadata', paint);
    audio.addEventListener('durationchange', paint);
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('play', paint);
    audio.addEventListener('pause', paint);
    audio.addEventListener('ended', function () {
      audio.currentTime = 0;
      paint();
    });
    var usedFallback = false;
    audio.addEventListener('error', function () {
      if (!usedFallback && audio.getAttribute('src') && audio.getAttribute('src').indexOf(AUDIO_BASE) === 0) {
        usedFallback = true;
        audio.src = AUDIO_FALLBACK + file;
        audio.load();
        paint();
        return;
      }
      time.textContent = T.loading;
    });

    paint();
  }
})();
