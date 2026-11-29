(function () {
  "use strict";
  function setLanguage(language) {
    var lang = language === "en" ? "en" : "fr";
    document.documentElement.lang = lang === "en" ? "en-CA" : "fr-CA";
    document.title =
      lang === "en"
        ? "MADIC PORTAL - RCICs and clients"
        : "MADIC PORTAIL - CRIC et clients";
    document.querySelectorAll("[data-fr][data-en]").forEach(function (element) {
      element.textContent = element.getAttribute("data-" + lang);
    });
    document
      .querySelectorAll("[data-aria-fr][data-aria-en]")
      .forEach(function (element) {
        element.setAttribute(
          "aria-label",
          element.getAttribute("data-aria-" + lang),
        );
      });
    document.querySelectorAll("[data-index-lang]").forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("data-index-lang") === lang),
      );
    });
    try {
      localStorage.setItem("madic-lang", lang);
    } catch (error) {}
  }
  document.querySelectorAll("[data-index-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      setLanguage(button.getAttribute("data-index-lang"));
    });
  });
  var initial = null;
  try {
    initial = new URLSearchParams(window.location.search).get("lang");
    if (initial !== "fr" && initial !== "en")
      initial = localStorage.getItem("madic-lang");
  } catch (error) {}
  setLanguage(initial);
})();

(function () {
  const root = document.documentElement;
  const select = document.getElementById('madic-public-theme');
  const media = matchMedia('(prefers-color-scheme: dark)');
  let theme = 'system';
  try { theme = localStorage.getItem('madic-admin-theme') || 'system'; } catch (_) {}
  if (!['system','light','dark'].includes(theme)) theme = 'system';
  function apply() { root.dataset.madicTheme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme; select.value = theme; }
  select.addEventListener('change', function () { theme = select.value; try { localStorage.setItem('madic-admin-theme',theme); } catch (_) {} apply(); });
  media.addEventListener('change', apply);
  window.addEventListener('storage', function(e) { if(e.key === 'madic-admin-theme') { theme = ['system','light','dark'].includes(e.newValue) ? e.newValue : 'system'; apply(); } });
  function translate() { select.setAttribute('aria-label', root.lang.startsWith('en') ? 'Appearance' : 'Apparence'); }
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']});
  translate(); apply();
})();
