// Revela os blocos das seções conforme entram na tela.
// O visual fica no style.css (.fade-in / .visible); aqui só marcamos quem anima e quando.
(function () {
  var SELECTOR = [
    '.section-head',
    '.facts',
    '.prose > p',
    '.stats > li',
    '.skill',
    '.timeline > li',
    '.project'
  ].join(',');

  var STAGGER = 0.08; // segundos entre irmãos que aparecem juntos
  var MAX_DELAY = 0.4;

  var items = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));

  // Irmãos do mesmo grupo (cards, itens de lista) entram em cascata.
  items.forEach(function (el) {
    var index = 0;
    var prev = el.previousElementSibling;
    while (prev) {
      if (prev.matches(SELECTOR)) index++;
      prev = prev.previousElementSibling;
    }
    el.style.setProperty('--reveal-delay', Math.min(index * STAGGER, MAX_DELAY) + 's');
    el.classList.add('fade-in');
  });

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target); // anima uma vez só
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach(function (el) { observer.observe(el); });
})();


// Linha do tempo da Experiência: a linha escura acompanha a rolagem
// até o meio da tela, e cada marcador alcançado fica preenchido.
(function () {
  var timeline = document.querySelector('.timeline');
  if (!timeline) return;
  var items = Array.prototype.slice.call(timeline.children);
  var ticking = false;

  function update() {
    ticking = false;
    var mark = window.innerHeight * 0.5;
    var dotTop = parseFloat(getComputedStyle(timeline).getPropertyValue('--tl-dot-top')) || 0;
    var rect = timeline.getBoundingClientRect();
    var start = rect.top + dotTop;
    var length = rect.bottom - start;
    var progress = length > 0 ? (mark - start) / length : 0;
    progress = Math.max(0, Math.min(1, progress));
    timeline.style.setProperty('--tl-progress', progress.toFixed(4));

    items.forEach(function (li) {
      var dot = li.getBoundingClientRect().top + dotTop;
      li.classList.toggle('is-active', dot <= mark);
    });
  }

  function request() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
})();

// Mostra o botão de voltar ao topo depois que a primeira tela sai de vista.
(function () {
  var button = document.querySelector('.to-top');
  if (!button) return;
  var ticking = false;

  function update() {
    ticking = false;
    button.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }, { passive: true });
  update();
})();

// Seta de rolar no hero: some assim que a pessoa começa a rolar a página.
(function () {
  var hint = document.querySelector('.scroll-hint');
  if (!hint) return;

  function update() {
    var hidden = window.scrollY > 40;
    hint.classList.toggle('is-hidden', hidden);
    if (hidden) window.removeEventListener('scroll', update);
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// Interruptor de tema: alterna html[data-theme] e guarda a escolha.
(function () {
  var root = document.documentElement;
  var button = document.querySelector('.tumbler');
  if (!button) return;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animTimer;

  function sync() {
    button.setAttribute('aria-checked', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
  }

  function apply(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  }

  button.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

    if (reduceMotion) { apply(next); return; }

    // Navegadores com View Transitions: o tema novo cresce em círculo
    // a partir do canto superior esquerdo até cobrir a tela.
    if (document.startViewTransition) {
      var radius = Math.hypot(window.innerWidth, window.innerHeight);
      root.classList.add('theme-switching');
      var transition = document.startViewTransition(function () { apply(next); });
      transition.finished.finally(function () { root.classList.remove('theme-switching'); });
      transition.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at 0 0)', 'circle(' + radius + 'px at 0 0)'] },
          { duration: 700, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
      return;
    }

    // Sem View Transitions: as cores mudam com uma transição suave.
    root.classList.add('theme-anim');
    clearTimeout(animTimer);
    animTimer = setTimeout(function () { root.classList.remove('theme-anim'); }, 600);
    apply(next);
  });

  sync();
})();

// Céu estrelado do tema escuro: gera as estrelas (box-shadow) das três camadas.
(function () {
  var sky = document.querySelector('.sky');
  if (!sky) return;

  var WIDTH = 2560;  // área onde as estrelas são espalhadas
  var HEIGHT = 2000; // altura de cada ciclo (igual ao translate da animação)
  var layers = [
    { el: sky.querySelector('.stars-sm'), count: 700, color: '#9a9a9a' },
    { el: sky.querySelector('.stars-md'), count: 200, color: '#c2c2c2' },
    { el: sky.querySelector('.stars-lg'), count: 100, color: '#e6e6e6' }
  ];

  layers.forEach(function (layer) {
    if (!layer.el) return;
    var shadows = [];
    for (var i = 0; i < layer.count; i++) {
      shadows.push(Math.floor(Math.random() * WIDTH) + 'px ' + Math.floor(Math.random() * HEIGHT) + 'px ' + layer.color);
    }
    layer.el.style.setProperty('--stars', shadows.join(','));
  });
})();

// Aviso de cookies: mostra a barra até a pessoa escolher, guarda a escolha
// e repassa ao Clarity. O link "Cookies" do rodapé reabre a barra.
(function () {
  var bar = document.querySelector('.cookie-bar');
  if (!bar) return;
  var KEY = 'cookie-consent';
  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}

  function show() { bar.hidden = false; }

  bar.addEventListener('click', function (event) {
    var button = event.target.closest('[data-consent]');
    if (!button) return;
    var value = button.getAttribute('data-consent');
    try { localStorage.setItem(KEY, value); } catch (e) {}
    if (window.clarity) {
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: value });
      if (value === 'denied') window.clarity('consent', false); // apaga cookies já gravados
    }
    bar.hidden = true;
  });

  var reopen = document.querySelector('.cookie-reopen');
  if (reopen) reopen.addEventListener('click', show);

  if (choice !== 'granted' && choice !== 'denied') show();
})();
