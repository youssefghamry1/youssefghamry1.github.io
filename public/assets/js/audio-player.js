(function () {
  var host = document.getElementById('article-audio');
  if (!host) return;
  var slug = host.getAttribute('data-article');
  if (!slug) return;
  fetch('/assets/audio/manifest.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (m) {
      if (!m || !m.articles || !m.articles[slug]) return;
      var wrap = document.createElement('div');
      wrap.className = 'p-4 rounded-2xl bg-black/40 border border-[#C6A15B]/40 flex flex-col sm:flex-row sm:items-center gap-3';
      var label = document.createElement('div');
      label.className = 'text-xs font-bold uppercase tracking-widest text-[#E5C78B] shrink-0';
      label.textContent = (document.documentElement.lang || 'en').indexOf('ar') === 0 ? 'استمع إلى المقال' : 'Listen to this article';
      var audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.className = 'w-full';
      audio.src = '/assets/audio/' + m.articles[slug];
      audio.setAttribute('aria-label', label.textContent);
      wrap.appendChild(label);
      wrap.appendChild(audio);
      host.appendChild(wrap);
      host.hidden = false;
    })
    .catch(function () {});
})();
