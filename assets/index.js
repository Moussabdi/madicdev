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
  const control = document.querySelector(".madic-theme-control");
  const trigger = control.querySelector(".madic-theme-trigger");
  const menu = control.querySelector("#madicThemeOptions");
  const choices = Array.from(menu.querySelectorAll("[data-theme-choice]"));
  const key = "madic-admin-theme";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const valid = (value) =>
    ["system", "light", "dark"].includes(value) ? value : "system";
  function read() {
    try {
      return valid(localStorage.getItem(key));
    } catch (_) {
      return "system";
    }
  }
  let theme = read();
  function appearance() {
    const resolved =
      theme === "system" ? (media.matches ? "dark" : "light") : theme;
    root.dataset.authTheme = resolved;
    root.dataset.madicTheme = resolved;
    root.dataset.madicAppearance = resolved;
    choices.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.themeChoice === theme),
      ),
    );
    const selected = choices.find(
      (button) => button.dataset.themeChoice === theme,
    );
    trigger
      .querySelector("svg")
      .replaceWith(selected.querySelector("svg").cloneNode(true));
  }
  function open(value) {
    menu.hidden = !value;
    trigger.setAttribute("aria-expanded", String(value));
  }
  trigger.addEventListener("click", () => open(menu.hidden));
  choices.forEach((button) =>
    button.addEventListener("click", () => {
      theme = valid(button.dataset.themeChoice);
      try {
        localStorage.setItem(key, theme);
      } catch (_) {}
      appearance();
      open(false);
      trigger.focus();
    }),
  );
  document.addEventListener("click", (event) => {
    if (!control.contains(event.target)) open(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      open(false);
      trigger.focus();
    }
  });
  if (media.addEventListener) media.addEventListener("change", appearance);
  else if (media.addListener) media.addListener(appearance);
  window.addEventListener("pageshow", appearance);
  window.addEventListener("focus", appearance);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) appearance();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      theme = read();
      appearance();
    }
  });
  appearance();
  function translate() {
    const en = root.lang.startsWith("en");
    trigger.title = en ? "Appearance" : "Apparence";
    trigger.setAttribute("aria-label", trigger.title);
    choices.forEach(
      (button, i) =>
        (button.querySelector("span").textContent = (
          en ? ["System", "Light", "Dark"] : ["Système", "Clair", "Sombre"]
        )[i]),
    );
  }
  new MutationObserver(translate).observe(root, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  translate();
})();
