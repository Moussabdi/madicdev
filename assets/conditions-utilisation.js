(function () {
  "use strict";
  var buttons = {
    fr: document.getElementById("fr"),
    en: document.getElementById("en"),
  };
  var footerButtons = {
    fr: document.getElementById("footer-fr"),
    en: document.getElementById("footer-en"),
  };
  function setLanguage(lang) {
    lang = lang === "en" ? "en" : "fr";
    document.documentElement.lang = lang === "en" ? "en-CA" : "fr-CA";
    var brandLabel = document.querySelector(".brand small");
    if (brandLabel)
      brandLabel.textContent = lang === "en" ? "PORTAL" : "PORTAIL";
    document.title =
      lang === "en"
        ? "Terms of Use | MADIC Portal"
        : "Conditions d’utilisation | MADIC Portail";
    document.querySelectorAll("[data-lang]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang") !== lang;
    });
    document.querySelectorAll("[data-fr][data-en]").forEach(function (el) {
      el.textContent = el.getAttribute("data-" + lang);
    });
    Object.keys(buttons).forEach(function (key) {
      buttons[key].setAttribute("aria-pressed", String(key === lang));
      if (footerButtons[key])
        footerButtons[key].setAttribute("aria-pressed", String(key === lang));
    });
    try {
      localStorage.setItem("madic-lang", lang);
    } catch (e) {}
    if (
      location.hash &&
      location.hash.startsWith("#" + (lang === "en" ? "fr" : "en") + "-")
    )
      history.replaceState(null, "", location.pathname + location.search);
  }
  buttons.fr.addEventListener("click", function () {
    setLanguage("fr");
  });
  buttons.en.addEventListener("click", function () {
    setLanguage("en");
  });
  if (footerButtons.fr)
    footerButtons.fr.addEventListener("click", function () {
      setLanguage("fr");
    });
  if (footerButtons.en)
    footerButtons.en.addEventListener("click", function () {
      setLanguage("en");
    });
  var lang = new URLSearchParams(location.search).get("lang");
  if (lang !== "fr" && lang !== "en") {
    try {
      lang = localStorage.getItem("madic-lang");
    } catch (e) {}
  }
  setLanguage(lang === "en" ? "en" : "fr");
})();

(function () {
  "use strict";
  const root = document.documentElement;
  const control = document.querySelector(".madic-theme-control");
  const trigger = control.querySelector(".madic-theme-trigger");
  const menu = control.querySelector("#madicThemeOptions");
  const choices = Array.from(menu.querySelectorAll("button"));
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const key = "madic-admin-theme";
  let theme = "system";
  function read() {
    try {
      const value = localStorage.getItem(key);
      theme = ["system", "light", "dark"].includes(value) ? value : "system";
    } catch (e) {}
  }
  function render() {
    const resolved =
      theme === "system" ? (media.matches ? "dark" : "light") : theme;
    root.dataset.madicTheme = resolved;
    root.dataset.madicAppearance = resolved;
    root.dataset.authTheme = resolved;
    choices.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.themeChoice === theme)),
    );
    const icon = choices
      .find((b) => b.dataset.themeChoice === theme)
      .querySelector("svg")
      .cloneNode(true);
    trigger.replaceChild(icon, trigger.querySelector("svg"));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = resolved === "dark" ? "#1F2937" : "#FFFFFF";
  }
  function refresh() {
    read();
    render();
  }
  function open(value) {
    menu.hidden = !value;
    trigger.setAttribute("aria-expanded", String(value));
  }
  function translate() {
    const en = root.lang.indexOf("en") === 0;
    trigger.title = en ? "Appearance" : "Apparence";
    trigger.setAttribute("aria-label", trigger.title);
    choices.forEach(
      (b, i) =>
        (b.querySelector("span").textContent = (
          en ? ["System", "Light", "Dark"] : ["Système", "Clair", "Sombre"]
        )[i]),
    );
  }
  trigger.addEventListener("click", () => open(menu.hidden));
  choices.forEach((b) =>
    b.addEventListener("click", () => {
      theme = b.dataset.themeChoice;
      try {
        localStorage.setItem(key, theme);
      } catch (e) {}
      render();
      open(false);
      trigger.focus();
    }),
  );
  document.addEventListener("click", (e) => {
    if (!control.contains(e.target)) open(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      open(false);
      trigger.focus();
    }
  });
  if (typeof media.addEventListener === "function")
    media.addEventListener("change", render);
  else if (typeof media.addListener === "function") media.addListener(render);
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) refresh();
  });
  window.addEventListener("focus", refresh);
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  new MutationObserver(translate).observe(root, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  refresh();
  translate();
})();
