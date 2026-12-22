// Shows the page in English or Chinese. Without this file both are shown.
(function () {
  var parts = document.querySelectorAll('[data-lang]'), buttons = document.querySelectorAll('.lang button');
  function show(lang) {
    parts.forEach(function (e) { e.hidden = e.dataset.lang !== lang; });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === lang)); });
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  }
  document.querySelector('.lang').hidden = false;
  buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.value); }); });
  show(/^zh/i.test(navigator.language || '') ? 'zh' : 'en');
})();
