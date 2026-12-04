"use strict";
(async () => {
  const $ = (id) => document.getElementById(id),
    params = new URLSearchParams(location.search),
    state = { clients: [], dossiers: [], space: null };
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
  let lang =
      params.get("lang") === "en"
        ? "en"
        : params.get("lang") === "fr"
          ? "fr"
          : read("madic_ui_language", "fr"),
    authorized = false,
    failed = false;
  const render = () => {
    document.documentElement.lang = lang === "en" ? "en-CA" : "fr-CA";
    document
      .querySelectorAll("[data-fr][data-en]")
      .forEach((el) => (el.textContent = el.dataset[lang]));
    $("status").textContent = authorized
      ? ""
      : failed
        ? lang === "en"
          ? "Access unavailable or unauthorized."
          : "Accès indisponible ou non autorisé."
        : lang === "en"
          ? "Verifying access…"
          : "Vérification des accès…";
    document.querySelectorAll("[data-target]").forEach((a) => {
      const u = new URL(a.dataset.target, location.href);
      u.searchParams.set("lang", lang);
      if (authorized) {
        u.searchParams.set("client", params.get("client"));
        u.searchParams.set("dossier", params.get("dossier"));
      }
      a.href = u.href;
    });
  };
  for (const l of ["fr", "en"])
    $(l).onclick = () => {
      lang = l;
      save("madic_ui_language", l);
      render();
    };
  const media = matchMedia("(prefers-color-scheme: dark)");
  let theme = read("madic-admin-theme", "system");
  if (!["system", "light", "dark"].includes(theme)) theme = "system";
  $("theme").value = theme;
  const appearance = () =>
    (document.documentElement.dataset.madicTheme =
      theme === "system" ? (media.matches ? "dark" : "light") : theme);
  $("theme").onchange = () => {
    theme = $("theme").value;
    save("madic-admin-theme", theme);
    appearance();
  };
  media.addEventListener("change", appearance);
  appearance();
  document.body.classList.toggle(
    "compact",
    read("madic-cric-sidebar", "expanded") === "collapsed",
  );
  $("collapse").onclick = () => {
    const v = document.body.classList.toggle("compact");
    save("madic-cric-sidebar", v ? "collapsed" : "expanded");
  };
  render();
  try {
    const db =
      typeof window.getMadicSupabase === "function" && window.supabase
        ? window.getMadicSupabase()
        : null;
    if (!db) throw Error("Configuration");
    const { data: auth, error: authError } = await db.auth.getUser();
    if (authError || !auth?.user) {
      location.replace("connexion-cric.html");
      return;
    }
    const uid = auth.user.id;
    const { data: app, error: appError } = await db
      .from("madic_cric_applications")
      .select("status")
      .eq("user_id", uid)
      .maybeSingle();
    if (appError) throw appError;
    const { data: superAdmin, error: adminError } = await db.rpc(
      "madic_is_super_admin",
    );
    if (adminError) throw adminError;
    if (!superAdmin && app?.status !== "approved")
      throw Error("Compte CRIC non approuvé.");
    const { data: spaces, error: spaceError } = await db
      .from("madic_cric_spaces")
      .select("id,name,access_status")
      .eq("owner_user_id", uid)
      .limit(1);
    if (spaceError) throw spaceError;
    const space = spaces?.[0];
    if (!space || space.access_status !== "active")
      throw Error("Espace CRIC absent ou suspendu.");
    const { data: allowed, error: permissionError } = await db.rpc(
      "madic_can_manage_cric_space",
      { p_space_id: space.id },
    );
    if (permissionError || allowed !== true)
      throw Error("Accès à cet espace non autorisé.");
    state.space = space;
    const { data: associations, error: associationsError } = await db
      .from("madic_cric_clients")
      .select("client_id")
      .eq("space_id", space.id);
    if (associationsError) throw associationsError;
    const ids = [...new Set((associations || []).map((row) => row.client_id))];
    if (ids.length) {
      const { data: profiles, error: profilesError } = await db
        .from("profiles")
        .select("id,first_name,last_name,email,phone")
        .in("id", ids);
      if (profilesError) throw profilesError;
      state.clients = profiles || [];
    }
    const { data: dossiers, error: dossiersError } = await db
      .from("dossiers")
      .select("id,client_id,space_id,reference,category,status")
      .eq("space_id", space.id);
    if (dossiersError) throw dossiersError;
    state.dossiers = (dossiers || []).filter((d) => ids.includes(d.client_id));

    const c = state.clients.find((c) => c.id === params.get("client"));
    const d = state.dossiers.find(
      (d) => d.id === params.get("dossier") && d.client_id === c?.id,
    );
    if (!c || !d) throw Error("Unauthorized case");
    $("client").textContent = [c.first_name, c.last_name]
      .filter(Boolean)
      .join(" ");
    $("case").textContent = [d.reference, d.category]
      .filter(Boolean)
      .join(" · ");
    authorized = true;
    $("workspace").hidden = false;
  } catch (error) {
    failed = true;
  }
  render();
})();
