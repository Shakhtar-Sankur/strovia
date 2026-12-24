/* Strovia motion: GSAP + ScrollTrigger. Everything degrades to plain content without GSAP or with reduced motion. */
(function () {
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = document.querySelector('.top');
  if (document.querySelector('.xhero') && top) {
    var sol = function () { top.classList.toggle('solid', scrollY > 40); };
    addEventListener('scroll', sol, { passive: true }); sol();
  }
  // pinned "measured from space" story works with or without GSAP (IntersectionObserver)
  var stage = document.querySelector('.xspace .stage');
  if (stage) {
    var steps = [].slice.call(document.querySelectorAll('.xspace .steps2>div'));
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        steps.forEach(function (s) { s.classList.toggle('on', s === e.target); });
        stage.className = 'stage s' + e.target.dataset.s;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so.observe(s); });
    if (rm || innerWidth < 900) { stage.className = 'stage s3'; }
  }
  // lazy video: play only when visible
  var vids = [].slice.call(document.querySelectorAll('video[data-lazy]'));
  var vo = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.dataset.loaded) { [].slice.call(v.querySelectorAll('source[data-src]')).forEach(function (s) { s.src = s.dataset.src; }); v.load(); v.dataset.loaded = 1; }
        if (!rm) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else { v.pause(); }
    });
  }, { rootMargin: '200px' });
  var slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (!slow) vids.forEach(function (v) { vo.observe(v); });

  if (rm || !window.gsap) return;
  var g = window.gsap; if (window.ScrollTrigger) g.registerPlugin(window.ScrollTrigger);

  // hero: masked line reveal + slow push-in on the video
  var hl = document.querySelectorAll('.xhero h1 .ln>span');
  if (hl.length) {
    g.from(hl, { yPercent: 115, duration: 1.15, ease: 'power4.out', stagger: .12, delay: .15 });
    g.from('.xhero p, .xhero .row, .xhero .kick', { y: 24, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .55 });
    g.fromTo('.xhero video', { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'power2.out' });
    if (window.ScrollTrigger) g.to('.xhero .in', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.xhero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  // counters
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, o = { v: 0 };
    var fmt = function (x) { return x.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    el.firstChild.nodeValue = fmt(0);
    g.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.firstChild.nodeValue = fmt(o.v); },
      scrollTrigger: window.ScrollTrigger ? { trigger: el, start: 'top 85%', once: true } : undefined });
  });
  if (!window.ScrollTrigger) return;
  // section headings rise in
  g.utils.toArray('.xfigs .lede, .xreel .head2 h2, .xroad h2, .xclose h2, .xtiles .xtile').forEach(function (el, i) {
    g.fromTo(el, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // parallax on closing video
  g.utils.toArray('[data-speed]').forEach(function (el) {
    g.to(el, { yPercent: parseFloat(el.dataset.speed) * 100, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // horizontal project reel (desktop only)
  var mm = g.matchMedia();
  mm.add('(min-width: 901px)', function () {
    var track = document.querySelector('.xreel .track');
    if (!track) return;
    var dist = function () { return track.scrollWidth - innerWidth; };
    g.to(track, { x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: '.xreel', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true } });
  });
  // magnetic buttons
  if (matchMedia('(pointer:fine)').matches) document.querySelectorAll('.xhero .btn, .xclose .btn').forEach(function (b) {
    b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); g.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3.out' }); });
    b.addEventListener('mouseleave', function () { g.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }); });
  });
  // page transition veil on internal links
  var veil = document.createElement('div'); veil.className = 'veil'; document.body.appendChild(veil);
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var h = a.getAttribute('href') || ''; if (!/\.html($|#)/.test(h) || h.indexOf('://') > -1 || h.charAt(0) === '#') return;
    e.preventDefault(); veil.classList.add('on'); setTimeout(function () { location.href = h; }, 320);
  });
  addEventListener('pageshow', function () { veil.classList.remove('on'); });
})();
