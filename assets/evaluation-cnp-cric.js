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
  let intake = null,
    intakeFailed = false;
  const fields = [
      [
        "noc",
        "Code CNP 2021 (à confirmer)",
        "2021 NOC code (to confirm)",
        "text",
      ],
      [
        "eca",
        "Équivalence canadienne du diplôme (EDE)",
        "Canadian education equivalency (ECA)",
        "text",
      ],
      ["eca_date", "Date du rapport EDE", "ECA report date", "date"],
      ["fr_date", "Date du test de français", "French test date", "date"],
      ["en_date", "Date du test d’anglais", "English test date", "date"],
      [
        "fr_listen",
        "Français - Compréhension orale (NCLC/CLB)",
        "French - Listening (NCLC/CLB)",
        "level",
      ],
      [
        "fr_read",
        "Français - Compréhension écrite (NCLC/CLB)",
        "French - Reading (NCLC/CLB)",
        "level",
      ],
      [
        "fr_speak",
        "Français - Expression orale (NCLC/CLB)",
        "French - Speaking (NCLC/CLB)",
        "level",
      ],
      [
        "fr_write",
        "Français - Expression écrite (NCLC/CLB)",
        "French - Writing (NCLC/CLB)",
        "level",
      ],
      [
        "en_listen",
        "Anglais - Compréhension orale (NCLC/CLB)",
        "English - Listening (NCLC/CLB)",
        "level",
      ],
      [
        "en_read",
        "Anglais - Compréhension écrite (NCLC/CLB)",
        "English - Reading (NCLC/CLB)",
        "level",
      ],
      [
        "en_speak",
        "Anglais - Expression orale (NCLC/CLB)",
        "English - Speaking (NCLC/CLB)",
        "level",
      ],
      [
        "en_write",
        "Anglais - Expression écrite (NCLC/CLB)",
        "English - Writing (NCLC/CLB)",
        "level",
      ],
      [
        "ca_months",
        "Mois de travail qualifié au Canada (3 dernières années)",
        "Months of skilled work in Canada (last 3 years)",
        "number",
      ],
      [
        "foreign_months",
        "Mois de travail qualifié à l’étranger (10 dernières années)",
        "Months of skilled work abroad (last 10 years)",
        "number",
      ],
      ["funds", "Fonds disponibles (CAD)", "Available funds (CAD)", "number"],
      [
        "offer_province",
        "Province de l’offre d’emploi",
        "Job offer province",
        "text",
      ],
      [
        "offer_hours",
        "Heures hebdomadaires de l’offre",
        "Weekly hours of job offer",
        "number",
      ],
      [
        "offer_duration",
        "Durée de l’offre et employeur",
        "Offer duration and employer",
        "text",
      ],
      [
        "spouse",
        "Conjoint accompagnant (oui/non/sans objet)",
        "Accompanying spouse (yes/no/not applicable)",
        "text",
      ],
      [
        "ca_study",
        "Études au Canada : diplôme, province, durée",
        "Canadian studies: credential, province, duration",
        "text",
      ],
      [
        "ties",
        "Liens provinciaux et statut au Canada",
        "Provincial ties and status in Canada",
        "text",
      ],
      [
        "nomination",
        "Désignation provinciale : province et volet",
        "Provincial nomination: province and stream",
        "text",
      ],
      [
        "trade",
        "Certificat de qualification canadien",
        "Canadian certificate of qualification",
        "text",
      ],
      [
        "business",
        "Expérience entrepreneuriale, actifs et investissement",
        "Business experience, assets and investment",
        "text",
      ],
    ],
    regions = [
      [
        "quebec",
        "Québec",
        "Quebec",
        "PSTQ",
        "https://www.quebec.ca/immigration",
      ],
      [
        "ontario",
        "Ontario",
        "Ontario",
        "OINP",
        "https://www.ontario.ca/fr/page/immigrer-en-ontario",
      ],
      [
        "colombie_britanique",
        "Colombie-Britannique",
        "British Columbia",
        "BC PNP",
        "https://www.welcomebc.ca/immigrate-to-b-c",
      ],
      [
        "alberta",
        "Alberta",
        "Alberta",
        "AAIP",
        "https://www.alberta.ca/immigration",
      ],
      [
        "saskatchewan",
        "Saskatchewan",
        "Saskatchewan",
        "SINP",
        "https://www.saskatchewan.ca/residents/moving-to-saskatchewan",
      ],
      [
        "manitoba",
        "Manitoba",
        "Manitoba",
        "MPNP",
        "https://immigratemanitoba.com/fr/",
      ],
      [
        "nouveau_brunswick",
        "Nouveau-Brunswick",
        "New Brunswick",
        "NBPNP",
        "https://www.gnb.ca/fr/sujet/famille-foyer-collectivite/immigration.html",
      ],
      [
        "nouvelle_ecosse",
        "Nouvelle-Écosse",
        "Nova Scotia",
        "NSNP",
        "https://liveinnovascotia.com/",
      ],
      [
        "ile_du_prince_edouard",
        "Île-du-Prince-Édouard",
        "Prince Edward Island",
        "PEI PNP",
        "https://www.princeedwardisland.ca/fr/sujet/immigration-0",
      ],
      [
        "terre_neuve_et_labrador",
        "Terre-Neuve-et-Labrador",
        "Newfoundland and Labrador",
        "NLPNP",
        "https://www.gov.nl.ca/immigration/",
      ],
      ["yukon", "Yukon", "Yukon", "YNP", "https://yukon.ca/fr/immigration"],
      [
        "territoires_du_nord_ouest",
        "Territoires du Nord-Ouest",
        "Northwest Territories",
        "NTNP",
        "https://www.ece.gov.nt.ca/fr/services/immigration-et-programme-des-candidats",
      ],
      [
        "nunavut",
        "Nunavut",
        "Nunavut",
        "-",
        "https://www.canada.ca/fr/services/immigration-citoyennete.html",
      ],
    ];
  const tr = (fr, en) => (lang === "en" ? en : fr);
  let selectedRegion = params.get("province") || "";
  function renderAssessment() {
    const out = $("assessment");
    if (!out) return;
    out.replaceChildren();
    const node = (tag, text, parent = out, cls = "") => {
      const e = document.createElement(tag);
      e.textContent = text;
      if (cls) e.className = cls;
      parent.append(e);
      return e;
    };
    const link = (label, url, parent = out) => {
      const a = node("a", label, parent);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return a;
    };
    if (
      intakeFailed ||
      !intake ||
      !intake.answers ||
      typeof intake.answers !== "object" ||
      Array.isArray(intake.answers)
    ) {
      node(
        "p",
        tr(
          "Formulaire absent ou inaccessible. Aucun résultat calculé.",
          "Intake missing or inaccessible. No results calculated.",
        ),
      );
      return;
    }
    const a = intake.answers,
      val = (k) =>
        typeof a[k] === "string" || typeof a[k] === "number"
          ? String(a[k]).trim()
          : "",
      missing = tr("Non renseigné", "Not provided");
    const grid = node("div", "", out, "assessment-grid");
    const card = (title, lines, url) => {
      const c = node("article", "", grid, "assessment-item");
      node("h3", title, c);
      for (const line of lines) node("p", line, c);
      if (url) link(tr("Source officielle", "Official source"), url, c);
      return c;
    };
    const line = (fr, en, k) => tr(fr, en) + ": " + (val(k) || missing);
    const fieldLine = ([k, fr, en]) => line(fr, en, "econ_" + k);
    const absent = fields.filter(([k]) => !val("econ_" + k));
    const mode = document.body.dataset.module;
    const ee =
      "https://www.canada.ca/fr/immigration-refugies-citoyennete/services/immigrer-canada/entree-express.html";
    node(
      "p",
      tr(
        "Présélection documentaire - admissibilité et pointage non confirmés.",
        "Documentary pre-screening - eligibility and score not confirmed.",
      ),
      out,
    );
    node(
      "p",
      tr("Formulaire : ", "Intake: ") +
        (intake.status === "submitted"
          ? tr("Soumis", "Submitted")
          : tr(
              "Brouillon ou statut non confirmé",
              "Draft or unconfirmed status",
            )),
      out,
    );
    const profile = () =>
      card(tr("Profil déclaré", "Declared profile"), [
        line("Date de naissance", "Date of birth", "date_naissance"),
        line("Scolarité", "Education", "niveau_scolarite"),
        line("Profession", "Occupation", "titre_emploi"),
        line("Destination", "Destination", "province_destination"),
        line("Offre", "Offer", "offre_emploi"),
      ]);
    const federal = () => {
      for (const [fr, en] of [
        ["Travailleurs qualifiés (fédéral)", "Federal Skilled Worker"],
        ["Expérience canadienne", "Canadian Experience Class"],
        ["Métiers spécialisés (fédéral)", "Federal Skilled Trades"],
      ])
        card(
          tr(fr, en),
          [
            tr(
              "Examen requis - aucun score certifié.",
              "Review required - no certified score.",
            ),
            ...fields
              .filter(([k]) =>
                [
                  "noc",
                  "eca",
                  "ca_months",
                  "foreign_months",
                  "fr_date",
                  "en_date",
                  "trade",
                ].includes(k),
              )
              .map(fieldLine),
          ],
          ee,
        );
    };
    const docs = () => {
      card(
        tr("Pièces à vérifier selon le volet", "Documents to review by stream"),
        [
          tr("Passeport et état civil", "Passport and civil status"),
          tr(
            "Diplômes et EDE si applicable",
            "Credentials and ECA if applicable",
          ),
          tr(
            "Tests linguistiques officiels valides",
            "Valid official language tests",
          ),
          tr(
            "Attestations de travail et fonctions",
            "Employment letters and duties",
          ),
          tr("Preuve de fonds, si exigée", "Proof of funds, if required"),
          tr(
            "Offre et pièces de l’employeur, si exigées",
            "Offer and employer documents, if required",
          ),
        ],
      );
    };
    const recommendations = () =>
      card(
        tr("Renseignements à compléter", "Information to complete"),
        absent.length
          ? absent.map(([k, fr, en]) => tr(fr, en))
          : [
              tr(
                "Vérifier les justificatifs et les critères du volet.",
                "Verify supporting documents and stream requirements.",
              ),
            ],
      );
    if (mode === "synthese") {
      profile();
      recommendations();
    }
    if (mode === "federale") {
      federal();
      card(
        tr("Compétences linguistiques déclarées", "Declared language skills"),
        fields.filter(([k]) => /^(fr|en)_/.test(k)).map(fieldLine),
      );
    }
    if (mode === "provinciale") {
      if (!regions.some((r) => r[0] === selectedRegion))
        selectedRegion = regions.some(
          (r) => r[0] === val("province_destination"),
        )
          ? val("province_destination")
          : regions[0][0];
      const controls = node("div", "", out, "assessment-actions"),
        label = node(
          "label",
          tr("Province ou territoire", "Province or territory"),
          controls,
        );
      const sel = document.createElement("select");
      label.append(sel);
      for (const r of regions) {
        const opt = node("option", r[lang === "en" ? 2 : 1], sel);
        opt.value = r[0];
      }
      sel.value = selectedRegion;
      sel.onchange = () => {
        selectedRegion = sel.value;
        render();
      };
      out.insertBefore(controls, grid);
      const r = regions.find((r) => r[0] === selectedRegion);
      card(
        r[lang === "en" ? 2 : 1] + " - " + r[3],
        [
          tr(
            "Critères et ouverture du volet à vérifier.",
            "Stream requirements and intake availability to verify.",
          ),
          line("Offre déclarée", "Declared offer", "offre_emploi"),
          ...fields
            .filter(([k]) =>
              [
                "offer_province",
                "offer_hours",
                "offer_duration",
                "ties",
                "ca_study",
                "nomination",
                "business",
              ].includes(k),
            )
            .map(fieldLine),
        ],
        r[4],
      );
      if (r[0] === "terre_neuve_et_labrador")
        for (const title of [
          "Express Entry Skilled Worker",
          "Skilled Worker",
          "International Graduate",
          "International Entrepreneur",
          "International Graduate Entrepreneur",
          "Atlantic Immigration Program",
        ])
          card(
            title,
            [
              tr(
                "Admissibilité non déterminée - vérifier les critères officiels.",
                "Eligibility undetermined - verify official requirements.",
              ),
            ],
            r[4],
          );
    }
    if (mode === "cnp")
      card(
        tr("Classification professionnelle", "Occupational classification"),
        [
          line("Titre", "Title", "titre_emploi"),
          line("Fonctions", "Duties", "taches_emploi"),
          line("Code CNP déclaré", "Declared NOC", "econ_noc"),
          tr(
            "Code et fonctions à valider par le CRIC.",
            "Code and duties require RCIC validation.",
          ),
        ],
        "https://noc.esdc.gc.ca/",
      );
    if (mode === "invitations")
      card(
        tr("Rondes officielles", "Official rounds"),
        [
          tr(
            "Aucune ronde importée ni probabilité calculée.",
            "No rounds imported or probability calculated.",
          ),
        ],
        ee,
      );
    if (mode === "recommandations") recommendations();
    if (mode === "documents") docs();
    if (mode === "frais-delais") {
      card(
        tr("Frais gouvernementaux", "Government fees"),
        [
          tr(
            "Montants à vérifier selon le programme et la famille.",
            "Amounts to verify by program and family.",
          ),
        ],
        "https://ircc.canada.ca/english/information/fees/fees.asp",
      );
      card(
        tr("Délais", "Processing times"),
        [
          tr(
            "Délai de traitement distinct de l’attente d’une invitation.",
            "Processing time is separate from waiting for an invitation.",
          ),
        ],
        "https://www.canada.ca/fr/immigration-refugies-citoyennete/services/demande/verifier-delais-traitement.html",
      );
    }
    if (mode === "rapport") {
      profile();
      federal();
      recommendations();
      docs();
      const b = node(
        "button",
        tr("Imprimer le rapport préparatoire", "Print preliminary report"),
        out,
        "assessment-actions",
      );
      b.type = "button";
      b.onclick = () => window.print();
    }
  }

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
    if (authorized) renderAssessment();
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
    try {
      const { data, error } = await db
        .from("madic_client_intake")
        .select("answers,status,updated_at")
        .eq("user_id", c.id)
        .maybeSingle();
      if (error) throw error;
      intake = data;
    } catch (_) {
      intakeFailed = true;
    }
    authorized = true;
    $("workspace").hidden = false;
  } catch (error) {
    failed = true;
  }
  render();
})();
