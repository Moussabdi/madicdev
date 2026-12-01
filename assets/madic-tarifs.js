let tarifsLanguage = "fr";
try {
  tarifsLanguage =
    new URLSearchParams(window.location.search).get("lang") ||
    localStorage.getItem("madic-lang") ||
    localStorage.getItem("madic_language") ||
    "fr";
} catch (_) {}
if (!["fr", "en"].includes(tarifsLanguage)) tarifsLanguage = "fr";
function applyTarifsLanguage(language) {
  tarifsLanguage = language;
  document.documentElement.lang = language === "en" ? "en-CA" : "fr-CA";
  document.querySelectorAll("[data-fr][data-en]").forEach((el) => {
    el.textContent = el.getAttribute("data-" + language);
  });
  document.querySelectorAll("[data-title-fr][data-title-en]").forEach((el) => {
    el.title = el.getAttribute("data-title-" + language);
  });
  document
    .querySelectorAll("[data-aria-label-fr][data-aria-label-en]")
    .forEach((el) => {
      el.setAttribute(
        "aria-label",
        el.getAttribute("data-aria-label-" + language),
      );
    });
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = meta.getAttribute("data-" + language);
  document.title = document
    .querySelector("title")
    .getAttribute("data-" + language);
  document
    .querySelectorAll("[data-set-lang]")
    .forEach((btn) =>
      btn.setAttribute(
        "aria-pressed",
        String(btn.dataset.setLang === language),
      ),
    );
  try {
    localStorage.setItem("madic-lang", language);
    localStorage.setItem("madic_language", language);
  } catch (_) {}
  setBilling(document.getElementById("annual").classList.contains("active"));
  update();
}
document
  .querySelectorAll("[data-set-lang]")
  .forEach((btn) =>
    btn.addEventListener("click", () =>
      applyTarifsLanguage(btn.dataset.setLang),
    ),
  );
const monthly = document.getElementById("monthly"),
  annual = document.getElementById("annual");
function setBilling(isAnnual) {
  monthly.classList.toggle("active", !isAnnual);
  annual.classList.toggle("active", isAnnual);
  monthly.setAttribute("aria-pressed", String(!isAnnual));
  annual.setAttribute("aria-pressed", String(isAnnual));
  document.getElementById("libre-price").textContent = isAnnual
    ? "358,80 $"
    : "29,90 $";
  document.getElementById("collectif-price").textContent = isAnnual
    ? "718,80 $"
    : "59,90 $";
  document.getElementById("libre-period").textContent = isAnnual
    ? tarifsLanguage === "en"
      ? "Per year · $29.90/month"
      : "Par année · 29,90 $/mois"
    : tarifsLanguage === "en"
      ? "Per month"
      : "Par mois";
  document.getElementById("collectif-period").textContent = isAnnual
    ? tarifsLanguage === "en"
      ? "Per year · $59.90/month"
      : "Par année · 59,90 $/mois"
    : tarifsLanguage === "en"
      ? "Per month"
      : "Par mois";
}
monthly.addEventListener("click", () => setBilling(false));
annual.addEventListener("click", () => setBilling(true));
const range = document.getElementById("dossiers");
function update() {
  const n = Number(range.value),
    flex = n * 5.9,
    libre = 29.9;
  document.getElementById("dossier-count").textContent = n;
  document.getElementById("flex-total").textContent = flex.toLocaleString(
    tarifsLanguage === "en" ? "en-CA" : "fr-CA",
    { style: "currency", currency: "CAD" },
  );
  document.getElementById("best-plan").textContent =
    flex < libre
      ? "Flex"
      : flex > libre
        ? "Libre"
        : tarifsLanguage === "en"
          ? "Both"
          : "Les deux";
  const saving = Math.abs(libre - flex).toLocaleString(
    tarifsLanguage === "en" ? "en-CA" : "fr-CA",
    { style: "currency", currency: "CAD" },
  );
  document.getElementById("savings").textContent =
    flex < libre
      ? tarifsLanguage === "en"
        ? `Flex would save you ${saving} per month.`
        : `Flex vous économiserait ${saving} par mois.`
      : tarifsLanguage === "en"
        ? `Libre would save you ${saving} per month.`
        : `Libre vous économiserait ${saving} par mois.`;
}
range.addEventListener("input", update);
update();

applyTarifsLanguage(tarifsLanguage);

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

// Comparison filter; independent of billing and appearance.
(function () {
  const filter = document.getElementById("madic-differences");
  const rows = Array.from(document.querySelectorAll(".features tbody tr"));
  filter.addEventListener("change", () => {
    let group = null;
    rows.forEach((row) => {
      if (row.classList.contains("madic-feature-group")) {
        group = row;
        group.hidden = filter.checked;
        return;
      }
      const values = Array.from(
        row.querySelectorAll("td"),
        (cell) => cell.dataset.fr || cell.textContent.trim(),
      );
      row.hidden =
        filter.checked && values.every((value) => value === values[0]);
      if (!row.hidden && group) group.hidden = false;
    });
  });
})();
