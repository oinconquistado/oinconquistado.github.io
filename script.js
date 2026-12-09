// Revela os blocos das seções conforme entram na tela.
// O visual fica no style.css (.fade-in / .visible); aqui só marcamos quem anima e quando.
(function () {
  var SELECTOR = [
    '.section-head',
    '.facts',
    '.prose > p',
    '.stats li',
    '.skill',
    '.timeline > li',
    '.project',
    '.contact-list',
    '.contact-form'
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

