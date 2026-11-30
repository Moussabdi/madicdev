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
  const root = document.documentElement,
    control = document.querySelector(".madic-theme-control"),
    trigger = control.querySelector(".madic-theme-trigger"),
    menu = control.querySelector("#madicThemeOptions"),
    choices = [...menu.querySelectorAll("button")],
    media = matchMedia("(prefers-color-scheme: dark)");
  const read = () => {
    try {
      return localStorage.getItem("madic-admin-theme") || "light";
    } catch (e) {
      return "light";
    }
  };
  let theme = read();
  function appearance() {
    if (!["system", "light", "dark"].includes(theme)) theme = "light";
    root.dataset.authTheme =
      theme === "system" ? (media.matches ? "dark" : "light") : theme;
    root.dataset.madicTheme = root.dataset.authTheme;
    root.dataset.madicAppearance = root.dataset.authTheme;
    choices.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.themeChoice === theme)),
    );
    trigger.querySelector("svg").replaceWith(
      choices
        .find((b) => b.dataset.themeChoice === theme)
        .querySelector("svg")
        .cloneNode(true),
    );
  }
  function positionMenu() {
    if (menu.hidden) return;
    menu.style.right = "0px";
    const bounds = menu.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    const left = Math.max(
      12,
      Math.min(bounds.left, viewport - 12 - bounds.width),
    );
    menu.style.right = `${bounds.left - left}px`;
  }
  function open(v) {
    menu.hidden = !v;
    trigger.setAttribute("aria-expanded", String(v));
    if (v) positionMenu();
  }
  window.addEventListener("resize", positionMenu);
  new ResizeObserver(positionMenu).observe(control);
  trigger.addEventListener("click", () => open(menu.hidden));
  choices.forEach((b) =>
    b.addEventListener("click", () => {
      theme = b.dataset.themeChoice;
      try {
        localStorage.setItem("madic-admin-theme", theme);
      } catch (e) {}
      appearance();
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
  media.addEventListener("change", appearance);
  window.addEventListener("storage", (e) => {
    if (e.key === "madic-admin-theme" || e.key === null) {
      theme = read();
      appearance();
    }
  });
  appearance();
  function translate() {
    const lang = root.lang.startsWith("en") ? "en" : "fr";
    trigger.title = lang === "en" ? "Appearance" : "Apparence";
    trigger.setAttribute("aria-label", trigger.title);
    choices.forEach(
      (b, i) =>
        (b.querySelector("span").textContent = (
          lang === "en"
            ? ["System", "Light", "Dark"]
            : ["Système", "Clair", "Sombre"]
        )[i]),
    );
    positionMenu();
  }
  new MutationObserver(translate).observe(root, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  translate();
})();
