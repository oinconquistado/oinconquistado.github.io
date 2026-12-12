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

// Tema: segue o do sistema e acompanha quando ele muda. O interruptor
// guarda uma escolha manual só enquanto ela difere do sistema.
(function () {
  var root = document.documentElement;
  var button = document.querySelector('.tumbler');
  if (!button) return;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var systemDark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  var animTimer;

  function systemTheme() {
    return systemDark && systemDark.matches ? 'dark' : 'light';
  }

  var metas = document.querySelectorAll('meta[name="theme-color"]');

  // Interruptor e cor da barra do navegador acompanham o tema atual.
  function sync() {
    var dark = root.getAttribute('data-theme') === 'dark';
    button.setAttribute('aria-checked', dark ? 'true' : 'false');
    for (var i = 0; i < metas.length; i++) metas[i].content = dark ? '#242424' : '#ffffff';
  }

  function apply(next) {
    root.setAttribute('data-theme', next);
    try {
      if (next === systemTheme()) localStorage.removeItem('theme');
      else localStorage.setItem('theme', next);
    } catch (e) {}
    sync();
  }

  function fadeTo(next) {
    if (reduceMotion) { apply(next); return; }
    root.classList.add('theme-anim');
    clearTimeout(animTimer);
    animTimer = setTimeout(function () { root.classList.remove('theme-anim'); }, 600);
    apply(next);
  }

  // O sistema mudou (ex.: modo escuro automático ao anoitecer): a página
  // acompanha, e a mudança mais recente vence a escolha manual antiga.
  if (systemDark) {
    var onSystemChange = function () {
      var next = systemTheme();
      if (root.getAttribute('data-theme') === next) { apply(next); return; }
      fadeTo(next);
    };
    if (systemDark.addEventListener) systemDark.addEventListener('change', onSystemChange);
    else if (systemDark.addListener) systemDark.addListener(onSystemChange);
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
    fadeTo(next);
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

// Registro de visita no ipinfo. O /lite/me devolve o IP de quem chamou, então
// a consulta sai do navegador do visitante e o ipinfo enxerga o IP dele (o JS
// não teria como descobrir isso sozinho). Nada é gravado neste site: o painel
// do ipinfo mostra só números agregados (total de consultas, países e redes).
// A API Lite é ilimitada; a /json gastaria a cota mensal da conta.
(function () {
  var TOKEN = '7fc5557f2bc4c4';
  if (!window.fetch) return;

  fetch('https://api.ipinfo.io/lite/me', {
    headers: { Authorization: 'Bearer ' + TOKEN },
    credentials: 'omit',
    keepalive: true // conclui a consulta mesmo se a pessoa sair da página
  }).catch(function () {}); // a resposta não é usada; interessa a consulta
})();
