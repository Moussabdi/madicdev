(async () => {
  const msg = document.getElementById("adminHomeMessage");
  const home = document.getElementById("adminHome");
  const conf = window.MADIC_CONFIG;
  if (!conf?.url || !conf?.anonKey || !window.supabase) {
    msg.dataset.fr = "Configuration Supabase indisponible.";
    msg.dataset.en = "Supabase configuration unavailable.";
    msg.textContent = window.madicAdminLanguage
      ? window.madicAdminLanguage(msg.dataset)
      : msg.dataset.fr;
    return;
  }
  const db = window.getMadicSupabase();
  try {
    const { data: authData, error: authError } = await db.auth.getUser();
    if (authError || !authData?.user) {
      location.replace("connexion.html");
      return;
    }
    const { data: isSuperAdmin, error: roleError } = await db.rpc(
      "madic_is_super_admin",
    );
    if (roleError || isSuperAdmin !== true) {
      location.replace("cric-dashboard.html");
      return;
    }
    home.hidden = false;
    msg.hidden = true;
    document
      .getElementById("logout")
      ?.addEventListener("click", async (event) => {
        event.preventDefault();
        await db.auth.signOut();
        location.href = "connexion.html";
      });
  } catch (error) {
    msg.dataset.fr = "Impossible de vérifier votre accès : ";
    msg.dataset.en = "Unable to verify your access: ";
    msg.dataset.errorDetail = error.message || String(error);
    msg.textContent =
      (window.madicAdminLanguage
        ? window.madicAdminLanguage(msg.dataset)
        : msg.dataset.fr) + msg.dataset.errorDetail;
  }
})();

/* MADIC : navigation CRIC uniforme. Icones Heroicons identiques au tableau de bord. */
(() => {
  "use strict";
  const init = () => {
    const sidebar = document.querySelector(".madic-unified-sidebar");
    if (
      !sidebar ||
      !sidebar
        .querySelector(".madic-unified-brand small")
        ?.textContent.includes("Espace professionnel")
    )
      return;
    const nav = sidebar.querySelector("nav");
    if (!nav) return;
    const iconBase =
      "https://raw.githubusercontent.com/tailwindlabs/heroicons/v2.2.0/optimized/24/outline/";
    const items = [
      ["cric-dashboard.html", "Vue d’ensemble", "squares-2x2", ""],
      ["gestion-clients-cric.html", "Clients", "users", "madic-v2-group-start"],
      ["gestion-dossiers-cric.html", "Outils CRIC", "folder-open", ""],
      [
        "messagerie-cric.html",
        "Messagerie",
        "chat-bubble-left-right",
        "madic-v2-group-start",
      ],
      ["rendez-vous-cric.html", "Rendez-vous", "calendar-days", ""],
      ["demandes-documents-cric.html", "Documents", "document-text", ""],
      ["echeances-cric.html", "Échéances", "calendar-days", ""],
      [
        "facturation-cric.html",
        "Facturation",
        "receipt-percent",
        "madic-v2-group-start",
      ],
      ["finances-cric.html", "Finances", "banknotes", ""],
      [
        "profil-professionnel-cric.html",
        "Mon profil professionnel",
        "identification",
        "",
      ],
    ];
    const current =
      (location.pathname.split("/").pop() || "cric-dashboard").replace(
        /\.html$/,
        "",
      ) + ".html";
    const fragment = document.createDocumentFragment();
    for (const [href, label, iconName, group] of items) {
      const link = document.createElement("a");
      link.href = href;
      link.dataset.madicPage = href;
      if (group) link.className = group;
      if (current === href) link.setAttribute("aria-current", "page");
      const holder = document.createElement("span");
      holder.setAttribute("aria-hidden", "true");
      const img = document.createElement("img");
      img.className = "madic-heroicon";
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.loading = "eager";
      img.decoding = "async";
      img.src = iconBase + iconName + ".svg";
      holder.appendChild(img);
      link.append(holder, document.createTextNode(label));
      fragment.appendChild(link);
    }
    nav.replaceChildren(fragment);
    const brand = sidebar.querySelector(".madic-unified-monogram");
    if (brand) {
      const logo = document.createElement("img");
      logo.src = "img/logo-madic.svg";
      logo.alt = "Logo MADIC";
      brand.replaceChildren(logo);
    }
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();

/* Administration : gestion FR/EN dans le JavaScript existant, sans nouveau script. */
(() => {
  "use strict";
  const switcher = document.getElementById("madicHeroLanguage");
  if (!switcher) return;
  const buttons = [...switcher.querySelectorAll("button[data-lang]")];
  let language = "fr";
  try {
    language =
      new URLSearchParams(location.search).get("lang") ||
      localStorage.getItem("madic-lang") ||
      localStorage.getItem("madic-language") ||
      "fr";
  } catch (_) {}
  const normalize = (value) => (value === "en" ? "en" : "fr");
  window.madicAdminLanguage = (dataset) =>
    dataset[normalize(language)] || dataset.fr || "";
  function apply(next) {
    language = normalize(next);
    document.documentElement.lang = language === "en" ? "en-CA" : "fr-CA";
    document.title =
      language === "en"
        ? "Administrator dashboard | MADIC"
        : "Tableau de bord administrateur | MADIC";
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.lang === language),
      ),
    );
    document
      .querySelectorAll(
        ".madic-unified-brand strong[data-fr][data-en], header .brand small[data-fr][data-en]",
      )
      .forEach((el) => {
        el.textContent = el.dataset[language];
      });
    document.querySelectorAll("[data-fr][data-en]").forEach((el) => {
      if (el.children.length === 0) el.textContent = el.dataset[language];
      if (el.dataset.errorDetail) el.textContent += el.dataset.errorDetail;
    });
    document
      .querySelectorAll("[data-aria-label-fr][data-aria-label-en]")
      .forEach((el) =>
        el.setAttribute(
          "aria-label",
          el.getAttribute("data-aria-label-" + language),
        ),
      );
    document
      .querySelectorAll("[data-title-fr][data-title-en]")
      .forEach((el) => (el.title = el.getAttribute("data-title-" + language)));
    try {
      localStorage.setItem("madic-lang", language);
      localStorage.setItem("madic-language", language);
    } catch (_) {}
  }
  buttons.forEach((button) =>
    button.addEventListener("click", () => apply(button.dataset.lang)),
  );
  apply(language);
})();

/* Phone navigation only; existing authentication and business logic unchanged. */
(() => {
  const init = () => {
    const drawer = document.getElementById("madicPhoneDrawer");
    const trigger = document.querySelector(".madic-phone-trigger");
    const close = drawer?.querySelector(".madic-phone-close");
    const shade = document.querySelector(".madic-phone-shade");
    if (!drawer || !trigger || !close || !shade) return;
    const mobile = matchMedia("(max-width:900px)");
    const set = (open, restore = false) => {
      open = open && mobile.matches;
      document.body.classList.toggle("madic-phone-open", open);
      trigger.setAttribute("aria-expanded", String(open));
      shade.hidden = !open;
      drawer.inert = mobile.matches && !open;
      if (open) close.focus();
      else if (restore && mobile.matches) trigger.focus();
    };
    trigger.addEventListener("click", () => set(true));
    close.addEventListener("click", () => set(false, true));
    shade.addEventListener("click", () => set(false, true));
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a[href]")) set(false);
    });
    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        document.body.classList.contains("madic-phone-open")
      )
        set(false, true);
    });
    if (typeof mobile.addEventListener === "function")
      mobile.addEventListener("change", () => set(false));
    else if (typeof mobile.addListener === "function")
      mobile.addListener(() => set(false));
    const lang = () => {
      const en = document.documentElement.lang.startsWith("en");
      trigger.setAttribute("aria-label", en ? "Open menu" : "Ouvrir le menu");
      close.setAttribute("aria-label", en ? "Close menu" : "Fermer le menu");
    };
    new MutationObserver(lang).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    lang();
    set(false);
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();

(() => {
  const form = document.getElementById("madicHeaderSearchForm");
  const field = document.getElementById("madicHeaderSearch");
  const sync = () => {
    const en = document.documentElement.lang.startsWith("en");
    const p = en ? "Search your space..." : "Rechercher dans votre espace...";
    if (field.placeholder !== p) field.placeholder = p;
  };
  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  sync();
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = field.value.trim().toLowerCase();
    if (!q) return;
    const a = [...document.querySelectorAll(".madic-cric-new-nav a")].find(
      (a) => a.textContent.toLowerCase().includes(q),
    );
    if (a) location.href = a.href;
    else {
      field.setCustomValidity(
        document.documentElement.lang.startsWith("en")
          ? "No matching section"
          : "Aucune section correspondante",
      );
      field.reportValidity();
      setTimeout(() => field.setCustomValidity(""), 1500);
    }
  });
})();

/* MADIC display preferences - UI only */
(() => {
  const init = () => {
    const root = document.documentElement,
      body = document.body,
      tools = document.querySelector(".madic-display-tools");
    if (!tools) return;
    const collapse = tools.querySelector(".madic-collapse"),
      trigger = tools.querySelector(".madic-theme-trigger"),
      menu = tools.querySelector("#madicThemeOptions"),
      choices = [...menu.querySelectorAll("button")],
      media = matchMedia("(prefers-color-scheme: dark)");
    const read = (k, d) => {
      try {
        return localStorage.getItem(k) || d;
      } catch {
        return d;
      }
    };
    const save = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
    };
    let compact = read("madic-admin-sidebar", "expanded") === "collapsed",
      theme = read("madic-admin-theme", "system");
    if (!["system", "light", "dark"].includes(theme)) theme = "system";
    const render = () => {
      const en = root.lang.startsWith("en");
      body.classList.toggle("madic-sidebar-compact", compact);
      root.dataset.madicAppearance =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      const label = compact
        ? en
          ? "Expand"
          : "Développer"
        : en
          ? "Collapse"
          : "Réduire";
      collapse.querySelector("span").textContent = label;
      collapse.title = label;
      collapse.setAttribute("aria-label", label);
      collapse.setAttribute("aria-expanded", String(!compact));
      trigger.title = en ? "Appearance" : "Apparence";
      trigger.setAttribute("aria-label", trigger.title);
      choices.forEach((b, i) => {
        b.querySelector("span").textContent = (
          en ? ["System", "Light", "Dark"] : ["Système", "Clair", "Sombre"]
        )[i];
        b.setAttribute("aria-pressed", String(b.dataset.themeChoice === theme));
      });
      trigger.querySelector("svg").replaceWith(
        choices
          .find((b) => b.dataset.themeChoice === theme)
          .querySelector("svg")
          .cloneNode(true),
      );
      document.querySelectorAll("#madicPhoneDrawer nav a").forEach((a) => {
        a.title = a.textContent.trim();
        a.setAttribute("aria-label", a.title);
      });
    };
    const open = (v) => {
      menu.hidden = !v;
      trigger.setAttribute("aria-expanded", String(v));
    };
    collapse.addEventListener("click", () => {
      compact = !compact;
      save("madic-admin-sidebar", compact ? "collapsed" : "expanded");
      render();
    });
    trigger.addEventListener("click", () => open(menu.hidden));
    choices.forEach((b) =>
      b.addEventListener("click", () => {
        theme = b.dataset.themeChoice;
        save("madic-admin-theme", theme);
        render();
        open(false);
        trigger.focus();
      }),
    );
    document.addEventListener("click", (e) => {
      if (!tools.contains(e.target)) open(false);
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
    const refreshTheme = () => {
      try {
        theme = localStorage.getItem("madic-admin-theme") || "system";
      } catch {}
      if (!["system", "light", "dark"].includes(theme)) theme = "system";
      render();
    };
    window.addEventListener("focus", refreshTheme);
    window.addEventListener("pageshow", refreshTheme);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refreshTheme();
    });
    new MutationObserver(render).observe(root, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    window.addEventListener("storage", (e) => {
      if (
        e.key === null ||
        ["madic-admin-sidebar", "madic-admin-theme"].includes(e.key)
      ) {
        compact = read("madic-admin-sidebar", "expanded") === "collapsed";
        theme = read("madic-admin-theme", "system");
        if (!["system", "light", "dark"].includes(theme)) theme = "system";
        render();
      }
    });
    render();
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
