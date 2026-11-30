(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return document.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  doc.classList.add('js');

  // Theme: remembered per browser, defaults to the system setting
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  function applyTheme() { doc.setAttribute('data-theme', dark ? 'dark' : 'light'); var b = document.getElementById('theme'); if (b) b.textContent = dark ? '☀' : '☾'; }
  applyTheme();
  var tb = q('#theme');
  if (tb) tb.addEventListener('click', function () {
    dark = !dark; applyTheme();
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  // Scroll progress bar
  var bar = q('#bar');
  if (bar) window.addEventListener('scroll', function () {
    var h = doc.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? window.scrollY / h * 100 : 0) + '%';
  }, { passive: true });

  // Typing headline
  var typed = q('#typed');
  if (typed) {
    var words = ['ASP.NET Core APIs', 'approval workflows', 'SQL Server databases', 'Razor front ends'];
    var wi = 0, ci = 0, back = false;
    (function tick() {
      var w = words[wi];
      if (reduce) { typed.textContent = words.join(', '); return; }
      typed.textContent = w.slice(0, ci);
      if (!back && ci === w.length) { back = true; return setTimeout(tick, 1600); }
      if (back && ci === 0) { back = false; wi = (wi + 1) % words.length; }
      ci += back ? -1 : 1;
      setTimeout(tick, back ? 30 : 65);
    })();
  }

  // Counting stats
  qa('[data-count]').forEach(function (el) {
    var target = +el.getAttribute('data-count'), suffix = el.getAttribute('data-suffix') || '', n = 0;
    if (reduce) { el.textContent = target + suffix; return; }
    var id = setInterval(function () { n++; el.textContent = n + suffix; if (n >= target) clearInterval(id); }, 140);
  });

  // Approval workflow demo
  var run = q('#run');
  if (run) {
    var steps = qa('.steps li'), status = q('#flow-status'), timer = null;
    var labels = ['Submitted', 'Approved', 'Approved', 'Booked'];
    function reset() {
      steps.forEach(function (s) { s.className = ''; s.querySelector('.tag').textContent = 'Waiting'; s.querySelector('.dot').textContent = ''; });
    }
    run.addEventListener('click', function () {
      clearTimeout(timer); reset(); var i = 0;
      run.textContent = 'Running…'; run.disabled = true;
      (function next() {
        if (i > 0) { var p = steps[i - 1]; p.className = 'done'; p.querySelector('.tag').textContent = labels[i - 1]; p.querySelector('.dot').textContent = '✓'; }
        if (i === steps.length) { status.textContent = 'Request complete.'; run.textContent = 'Run again'; run.disabled = false; return; }
        steps[i].className = 'busy'; steps[i].querySelector('.tag').textContent = 'In review';
        status.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
        i++; timer = setTimeout(next, reduce ? 150 : 900);
      })();
    });
  }

  // Project filter
  qa('.chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      qa('.chips button').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      var f = b.getAttribute('data-f');
      qa('[data-co]').forEach(function (c) { c.classList.toggle('hide', f !== 'all' && c.getAttribute('data-co') !== f); });
    });
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    qa('main h2, .card, .skills > *, .rules li, .rows > li, .tl > li, .project').forEach(function (n) { n.classList.add('rv'); io.observe(n); });
  }
})();
