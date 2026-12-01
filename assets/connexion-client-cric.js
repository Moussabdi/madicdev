(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const translations = {
    brand: ["PORTAIL", "PORTAL"],
    "nav.login": ["Connexion", "Sign in"],
    "nav.signup": ["Inscription", "Register"],
    "nav.space": ["Mon espace client", "My client portal"],
    eyebrow: [
      "PORTAIL CLIENT DE VOTRE CONSULTANT",
      "YOUR CONSULTANT’S CLIENT PORTAL",
    ],
    heading: ["Connexion", "Sign in"],
    description: [
      "Consultez les dossiers associés au cabinet qui vous a invité.",
      "View the cases associated with the firm that invited you.",
    ],
    email: ["Courriel", "Email"],
    password: ["Mot de passe", "Password"],
    submit: ["Se connecter", "Sign in"],
    forgot: ["Mot de passe oublié ?", "Forgot password?"],
    invite: [
      "Votre consultant vous transmet un lien d’invitation personnel.",
      "Your consultant will send you a personal invitation link.",
    ],
  };
  let lang = "fr";
  try {
    const urlLang = new URLSearchParams(location.search).get("lang");
    const stored =
      localStorage.getItem("madic_ui_language") ||
      localStorage.getItem("madic-lang");
    lang =
      urlLang === "fr" || urlLang === "en"
        ? urlLang
        : stored === "en"
          ? "en"
          : "fr";
  } catch (_) {}
  const password = $("password");
  const toggle = $("password-toggle");
  const message = $("message");
  const tr = (fr, en) => (lang === "en" ? en : fr);
  const msg = (fr, en) => {
    if (message) message.textContent = tr(fr, en || fr);
  };

  function render() {
    document.documentElement.lang = lang === "en" ? "en-CA" : "fr-CA";
    document.title = tr(
      "Connexion client CRIC | MADIC",
      "CRIC client sign in | MADIC",
    );
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const pair = translations[el.dataset.i18n];
      if (pair) el.textContent = pair[lang === "en" ? 1 : 0];
    });
    document.querySelectorAll("[data-fr][data-en]").forEach((el) => {
      el.textContent = el.getAttribute("data-" + lang);
    });
    document
      .querySelectorAll(".madic-lang-switch [data-lang]")
      .forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
      });
    const label = $("password-toggle-label");
    if (password && toggle && label) {
      const hidden = password.type === "password";
      label.textContent = tr(
        hidden ? "Afficher" : "Masquer",
        hidden ? "Show" : "Hide",
      );
      toggle.setAttribute(
        "aria-label",
        tr(
          hidden ? "Afficher le mot de passe" : "Masquer le mot de passe",
          hidden ? "Show password" : "Hide password",
        ),
      );
      toggle.setAttribute("aria-pressed", String(!hidden));
    }
    const skip = document.querySelector(".madic8-skip");
    if (skip)
      skip.textContent = tr(
        "Aller au contenu principal",
        "Skip to main content",
      );
    const footer = document.querySelector("footer.madic-footer");
    if (footer)
      footer.setAttribute(
        "aria-label",
        tr("Pied de page MADIC", "MADIC footer"),
      );
    const footerNav = document.querySelector(".madic-footer-right");
    if (footerNav)
      footerNav.setAttribute(
        "aria-label",
        tr("Liens du pied de page", "Footer links"),
      );
    try {
      localStorage.setItem("madic_ui_language", lang);
      localStorage.setItem("madic-lang", lang);
    } catch (_) {}
  }
  document.querySelectorAll(".madic-lang-switch [data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lang = btn.dataset.lang === "en" ? "en" : "fr";
      render();
    });
  });
  if (toggle && password)
    toggle.addEventListener("click", () => {
      password.type = password.type === "password" ? "text" : "password";
      render();
    });
  render();

  const cfg = window.MADIC_CONFIG;
  if (
    !cfg?.url ||
    !cfg?.anonKey ||
    !window.supabase ||
    typeof window.getMadicSupabase !== "function"
  ) {
    msg(
      "Configuration Supabase manquante.",
      "Supabase configuration is missing.",
    );
    return;
  }
  const db = window.getMadicSupabase();
  const form = $("login");
  if (form)
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = form.elements.namedItem("email").value.trim();
      const pass = form.elements.namedItem("password").value;
      const submit = form.querySelector('[type="submit"]');
      if (submit) submit.disabled = true;
      try {
        const { error } = await db.auth.signInWithPassword({
          email,
          password: pass,
        });
        if (error) {
          msg(error.message);
          return;
        }
        if (!(await window.madicRequireMfa(db))) return;
        const { data: spaces, error: spacesError } = await db.rpc(
          "madic_my_cric_client_spaces",
        );
        if (spacesError) throw spacesError;
        if (!spaces?.length) {
          msg(
            "Ce compte n’est associé à aucun cabinet CRIC. Contactez votre consultant.",
            "This account is not associated with any RCIC firm. Contact your consultant.",
          );
          return;
        }
        const { error: logError } = await db.rpc(
          "madic_record_client_portal_login",
        );
        if (logError)
          console.warn(
            "MADIC : connexion client non journalisée :",
            logError.message,
          );
        location.replace("dashboard-client-cric.html");
      } catch (error) {
        msg(
          "Vérification des accès impossible : " + error.message,
          "Unable to verify access: " + error.message,
        );
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  $("forgot")?.addEventListener("click", async () => {
    const email = $("email")?.value.trim();
    if (!email) {
      msg("Indiquez votre courriel.", "Enter your email address.");
      return;
    }
    try {
      const { error } = await db.auth.resetPasswordForEmail(email, {
        redirectTo: new URL("reset.html", location.href).href,
      });
      if (error) msg(error.message);
      else
        msg(
          "Si ce compte existe, un courriel sera envoyé.",
          "If this account exists, an email will be sent.",
        );
    } catch (error) {
      msg(error.message);
    }
  });
})();

(function () {
  "use strict";
  function apply(lang) {
    lang = lang === "en" ? "en" : "fr";
    document
      .querySelectorAll(".madic-footer [data-fr][data-en]")
      .forEach(function (el) {
        el.textContent = el.getAttribute("data-" + lang);
        if (el.hasAttribute("data-href-" + lang)) {
          el.setAttribute("href", el.getAttribute("data-href-" + lang));
        }
      });
  }
  var lang = "fr";
  try {
    lang =
      new URLSearchParams(location.search).get("lang") ||
      localStorage.getItem("madic-lang") ||
      "fr";
  } catch (e) {}
  apply(
    document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "fr",
  );
  // Keep footer labels and destination URLs in sync with the page language.
  var observer = new MutationObserver(function () {
    apply(
      document.documentElement.lang.toLowerCase().startsWith("en")
        ? "en"
        : "fr",
    );
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "madic-lang") apply(e.newValue);
  });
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
      return localStorage.getItem("madic-admin-theme") || "system";
    } catch (e) {
      return "system";
    }
  };
  let theme = read();
  function appearance() {
    if (!["system", "light", "dark"].includes(theme)) theme = "system";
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
  function open(v) {
    menu.hidden = !v;
    trigger.setAttribute("aria-expanded", String(v));
  }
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
  if (typeof media.addEventListener === "function")
    media.addEventListener("change", appearance);
  else if (typeof media.addListener === "function")
    media.addListener(appearance);
  window.addEventListener("focus", appearance);
  window.addEventListener("pageshow", appearance);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) appearance();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === "madic-admin-theme" || e.key === null) {
      theme = read();
      appearance();
    }
  });
  appearance();
  function translate() {
    const lang = root.lang.startsWith("en") ? "en" : "fr";
    document
      .querySelectorAll("[data-auth-fr][data-auth-en]")
      .forEach((el) => (el.textContent = el.getAttribute("data-auth-" + lang)));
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
    document
      .querySelectorAll("title[data-fr][data-en]")
      .forEach((el) => (document.title = el.getAttribute("data-" + lang)));
  }
  new MutationObserver(translate).observe(root, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  translate();
  const input = document.getElementById("onboardPassword"),
    button = document.getElementById("auth-onboard-toggle");
  if (input && button) {
    function label() {
      const en = root.lang.startsWith("en"),
        visible = input.type === "text";
      button.setAttribute("aria-pressed", String(visible));
      button.setAttribute(
        "aria-label",
        en
          ? visible
            ? "Hide password"
            : "Show password"
          : visible
            ? "Masquer le mot de passe"
            : "Afficher le mot de passe",
      );
    }
    button.addEventListener("click", () => {
      input.type = input.type === "password" ? "text" : "password";
      label();
    });
    new MutationObserver(label).observe(root, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    label();
  }
})();
