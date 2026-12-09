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
