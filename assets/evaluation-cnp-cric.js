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
    const fieldLine = ([k, fr, en]) => {
      if (k === "noc" && val("econ_noc_unknown") === "oui")
        return (
          tr(fr, en) +
          ": " +
          tr(
            "Profession introuvable - à vérifier",
            "Occupation not found - review required",
          )
        );
      return line(fr, en, "econ_" + k);
    };
    const noOffer = /^(aucun|non|no|none)$/i.test(val("offre_emploi"));
    const absent = fields.filter(
      ([k]) =>
        !val("econ_" + k) &&
        !(noOffer && k.startsWith("offer_")) &&
        !(k === "eca_date" && ["none", "pending"].includes(val("econ_eca"))) &&
        !(
          /^(en|fr)_/.test(k) &&
          /^(non|no|aucun)$/i.test(val("question_lang_" + k.slice(0, 2)))
        ),
    );
    const age = (() => {
      const d = new Date(val("date_naissance") + "T00:00:00");
      const n = new Date();
      return Number.isNaN(+d) || d > n
        ? null
        : n.getFullYear() -
            d.getFullYear() -
            Number(
              n.getMonth() < d.getMonth() ||
                (n.getMonth() === d.getMonth() && n.getDate() < d.getDate()),
            );
    })();
    const mode = document.body.dataset.module;
    const nocSummary = () =>
      card(
        tr(
          "CNP déclarée - validation requise",
          "Declared NOC - review required",
        ),
        [
          line("Profession", "Occupation", "titre_emploi"),
          line("Code présélectionné", "Preselected code", "econ_noc"),
          tr(
            "La CNP définitive n’est pas validée.",
            "Final NOC has not been validated.",
          ),
        ],
        "https://noc.esdc.gc.ca/",
      );
    if (
      [
        "synthese",
        "federale",
        "provinciale",
        "recommandations",
        "rapport",
      ].includes(mode)
    )
      nocSummary();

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
        line(
          "Années d’études déclarées",
          "Declared years of education",
          "nbr_annee_etude",
        ),
        tr("Âge", "Age") + ": " + (age ?? missing),
        line("Nationalité", "Citizenship", "pays_nationalite"),
        line("Pays de résidence", "Country of residence", "pays_residence"),
        line("Expérience déclarée", "Declared experience", "nbr_annee_exp"),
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
                (fr === "Expérience canadienne"
                  ? ["noc", "ca_months", "fr_date", "en_date"]
                  : fr === "Métiers spécialisés (fédéral)"
                    ? ["noc", "trade", "fr_date", "en_date"]
                    : [
                        "noc",
                        "eca",
                        "foreign_months",
                        "fr_date",
                        "en_date",
                        "funds",
                      ]
                ).includes(k),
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
      card(tr("Projet et orientation", "Project and pathway"), [
        val("province_destination") === "quebec"
          ? tr(
              "Destination Québec déclarée : examiner le PSTQ. Les programmes Entrée express exigent une intention de résidence hors Québec.",
              "Quebec destination declared: review PSTQ. Express Entry requires intent to reside outside Quebec.",
            )
          : tr(
              "Vérifier la destination et les conditions de chaque programme.",
              "Verify destination and individual program conditions.",
            ),
        tr("SCG : non établi", "CRS: not established"),
      ]);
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
          line("Emploi actuel", "Current employment", "emploi_actuel"),
          line("Expérience", "Experience", "nbr_annee_exp"),
          tr("FEER déclaré par le code", "TEER from declared code") +
            ": " +
            (val("econ_noc_unknown") !== "oui" &&
            /^[0-9][0-5][0-9]{3}$/.test(val("econ_noc"))
              ? val("econ_noc")[1]
              : missing),
          fieldLine(["noc", "Code CNP déclaré", "Declared NOC"]),
          tr("CNP définitive : non validée", "Final NOC: not validated"),
          ...(val("econ_noc_unknown") === "oui"
            ? [
                tr(
                  "Profession introuvable selon le client",
                  "Occupation not found by client",
                ),
              ]
            : []),
          tr(
            "Code et fonctions à valider par le CRIC.",
            "Code and duties require RCIC validation.",
          ),
        ],
        "https://noc.esdc.gc.ca/",
      );
    if (mode === "invitations") {
      const c = card(
        tr(
          "Historique national des invitations",
          "National invitation history",
        ),
        [],
      );
      c.classList.add("assessment-wide");
      const filters = node("div", "", c, "assessment-filters");
      const select = (title, options) => {
        const l = node("label", title, filters);
        const s = node("select", "", l);
        for (const [v, t] of options) {
          const o = node("option", t, s);
          o.value = v;
        }
        return s;
      };
      const admin = select(tr("Administration", "Jurisdiction"), [
        ["federal", tr("Canada - Entrée express", "Canada - Express Entry")],
        ...regions
          .filter((r) => r[0] !== "nunavut")
          .map((r) => [r[0], r[lang === "en" ? 2 : 1] + " - " + r[3]]),
      ]);
      const year = select(tr("Année", "Year"), [
        ["all", tr("Toutes", "All")],
        ...Array.from({ length: 12 }, (_, i) => [
          String(new Date().getFullYear() - i),
          String(new Date().getFullYear() - i),
        ]),
      ]);
      const category = select(tr("Volet ou catégorie", "Stream or category"), [
        ["all", tr("Toutes", "All")],
      ]);
      const period = select(tr("Période", "Period"), [
        ["all", tr("Toutes les dates", "All dates")],
        ["90", tr("90 derniers jours", "Last 90 days")],
      ]);
      const source = link(
        tr("Source gouvernementale officielle", "Official government source"),
        ee,
        c,
      );
      const metrics = node("div", "", c, "assessment-metrics");
      const chart = node("div", "", c, "assessment-item");
      const tableWrap = node("div", "", c, "assessment-scroll");
      const analysis = node("p", "", c);
      const refresh = () => {
        const r = regions.find((r) => r[0] === admin.value);
        source.href =
          admin.value === "federal"
            ? "https://www.canada.ca/fr/immigration-refugies-citoyennete/organisation/mandat/politiques-directives-operationnelles-ententes-accords/instructions-ministerielles/entree-express-rondes.html"
            : admin.value === "quebec"
              ? "https://www.quebec.ca/immigration/permanente/travailleurs-qualifies/programme-selection-travailleurs-qualifies/invitation"
              : r[4];
        metrics.replaceChildren();
        for (const label of [
          tr("Pointage client", "Client score"),
          tr("Seuil moyen", "Mean cutoff"),
          tr("Seuil minimal", "Minimum cutoff"),
          tr("Seuil maximal", "Maximum cutoff"),
          tr("Seuil médian", "Median cutoff"),
          tr("Écart avec la moyenne", "Gap to mean"),
          tr("Enregistrements", "Records"),
          tr("Volume publié", "Published volume"),
        ]) {
          const m = node("div", label, metrics, "assessment-metric");
          node("strong", "-", m);
        }
        chart.replaceChildren();
        node("h3", tr("Évolution des seuils", "Cutoff trends"), chart);
        node(
          "p",
          tr(
            "Données officielles non synchronisées. Aucun graphique disponible.",
            "Official data not synchronized. No chart available.",
          ),
          chart,
        );
        tableWrap.replaceChildren();
        const table = node("table", "", tableWrap, "assessment-table");
        const row = node("tr", "", node("thead", "", table));
        for (const label of [
          tr("Date / Catégorie", "Date / Category"),
          tr("Volume", "Volume"),
          tr("Seuil", "Cutoff"),
          tr("Écart", "Gap"),
        ])
          node("th", label, row);
        const td = node(
          "td",
          tr("Aucune donnée vérifiée disponible", "No verified data available"),
          node("tr", "", node("tbody", "", table)),
        );
        td.colSpan = 4;
        analysis.textContent = tr(
          "Synchronisation gouvernementale non configurée. Aucun seuil ni score inventé.",
          "Government synchronization not configured. No fabricated cutoff or score.",
        );
      };
      admin.value = regions.some(
        (r) => r[0] === val("province_destination") && r[0] !== "nunavut",
      )
        ? val("province_destination")
        : "federal";
      for (const s of [admin, year, category, period])
        s.addEventListener("change", refresh);
      refresh();
    }

    if (mode === "recommandations") {
      recommendations();
      card(tr("Plan d’action", "Action plan"), [
        ...(noOffer
          ? [
              tr(
                "Explorer les volets sans offre obligatoire et les employeurs admissibles.",
                "Explore streams without mandatory offers and eligible employers.",
              ),
            ]
          : []),
        ...(!val("econ_eca")
          ? [
              tr(
                "Faire confirmer l’équivalence du diplôme étranger si exigée.",
                "Confirm foreign credential equivalency where required.",
              ),
            ]
          : []),
        ...(!val("econ_noc") || val("econ_noc_unknown") === "oui"
          ? [
              tr(
                "Comparer les fonctions réelles aux descriptions CNP.",
                "Compare actual duties with NOC descriptions.",
              ),
            ]
          : []),
      ]);
    }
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
    document
      .querySelectorAll("[data-madic-fr][data-madic-en]")
      .forEach(
        (el) =>
          (el.textContent =
            el.dataset["madic" + (lang === "en" ? "En" : "Fr")]),
      );
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
      b.classList.toggle("madic-lang-active", b.dataset.lang === lang);
    });
    if ($("madicHeaderSearch"))
      $("madicHeaderSearch").placeholder =
        $("madicHeaderSearch").dataset[
          "madic" + (lang === "en" ? "En" : "Fr") + "Placeholder"
        ];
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
      if (params.get("client") && params.get("dossier")) {
        u.searchParams.set("client", params.get("client"));
        u.searchParams.set("dossier", params.get("dossier"));
      }
      a.href = u.href;
    });
    if (authorized) renderAssessment();
  };
  document.querySelectorAll("[data-lang]").forEach(
    (b) =>
      (b.onclick = () => {
        lang = b.dataset.lang;
        save("madic_ui_language", lang);
        render();
      }),
  );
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
    $("logout").onclick = async () => {
      await db.auth.signOut();
      location.replace("connexion-cric.html");
    };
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
  if (failed && (!params.get("client") || !params.get("dossier"))) {
    $("status").textContent = tr(
      "Sélectionnez un client et un dossier dans Outils CRIC.",
      "Select a client and case in RCIC Tools.",
    );
  }
})();

(function () {
  function init() {
    var logout = document.getElementById("cricLogout");
    if (logout) {
      logout.addEventListener("click", function () {
        var original =
          document.getElementById("logout") ||
          document.getElementById("madicMsgLogout");
        if (original) original.click();
      });
    }
    var form = document.getElementById("madicHeaderSearchForm");
    if (form)
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = document.getElementById("madicHeaderSearch");
        var value = q ? q.value.trim() : "";
        window.location.href =
          "cric-dashboard.html" +
          (value ? "?search=" + encodeURIComponent(value) : "");
      });
    var name = document.getElementById("madicHeaderProfileName");
    var license = document.getElementById("madicHeaderProfileLicense");
    if (name && window.getMadicSupabase) {
      try {
        window
          .getMadicSupabase()
          .auth.getUser()
          .then(async function (r) {
            var u = r && r.data && r.data.user;
            if (!u) return;
            var m = u.user_metadata || {};
            var db = window.getMadicSupabase();
            var result = await db
              .from("madic_cric_applications")
              .select("full_name,license_number")
              .eq("user_id", u.id)
              .maybeSingle();
            var a = result.data || {};
            name.textContent =
              a.full_name ||
              m.full_name ||
              m.name ||
              u.email ||
              name.textContent;
            if (license)
              license.textContent =
                "CRIC " + (a.license_number || m.license_number || "");
          })
          .catch(function () {});
      } catch (e) {}
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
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
        document.getElementById("madicThemeOptions")?.hidden !== false &&
        document.body.classList.contains("madic-phone-open")
      )
        set(false, true);
    });
    mobile.addEventListener("change", () => set(false));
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
    let compact = read("madic-cric-sidebar", "expanded") === "collapsed",
      theme = read("madic-admin-theme", "system");
    if (!["system", "light", "dark"].includes(theme)) theme = "system";
    let renderedLanguage;
    let renderedTheme;
    const render = () => {
      renderedLanguage = root.lang;
      const en = root.lang.startsWith("en");
      body.classList.toggle("madic-sidebar-compact", compact);
      root.dataset.madicAppearance =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      root.dataset.madicTheme = root.dataset.madicAppearance;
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
      if (renderedTheme !== theme)
        trigger.querySelector("svg").replaceWith(
          choices
            .find((b) => b.dataset.themeChoice === theme)
            .querySelector("svg")
            .cloneNode(true),
        );
      renderedTheme = theme;
      document
        .querySelectorAll(
          "#madicPhoneDrawer nav a, #madicPhoneDrawer nav summary",
        )
        .forEach((a) => {
          a.title = a.textContent.trim();
          a.setAttribute("aria-label", a.title);
        });
    };
    const phone = matchMedia("(max-width:900px)");
    const floating = () => compact && typeof menu.showPopover === "function";
    const positionMenu = () => {
      if (!menu.matches(":popover-open")) return;
      const drawer = document.getElementById("madicPhoneDrawer");
      const anchor = trigger.getBoundingClientRect();
      const edge = drawer.getBoundingClientRect().right;
      menu.style.setProperty(
        "--madic-popup-x",
        Math.max(8, Math.min(edge + 4, innerWidth - menu.offsetWidth - 8)) +
          "px",
      );
      menu.style.setProperty(
        "--madic-popup-y",
        Math.max(
          8,
          Math.min(
            anchor.bottom - menu.offsetHeight,
            innerHeight - menu.offsetHeight - 8,
          ),
        ) + "px",
      );
    };
    const open = (v) => {
      if (menu.hasAttribute("popover")) {
        if (menu.matches(":popover-open")) menu.hidePopover();
        menu.removeAttribute("popover");
      }
      menu.hidden = !v;
      if (v && floating()) {
        menu.setAttribute("popover", "manual");
        menu.showPopover();
        positionMenu();
      }
      trigger.setAttribute("aria-expanded", String(v));
    };
    if (typeof phone.addEventListener === "function")
      phone.addEventListener("change", () => open(false));
    else if (typeof phone.addListener === "function")
      phone.addListener(() => open(false));
    window.addEventListener("resize", positionMenu);
    document
      .getElementById("madicPhoneDrawer")
      .addEventListener("scroll", positionMenu);
    new MutationObserver(() => {
      if (phone.matches && !body.classList.contains("madic-phone-open"))
        open(false);
    }).observe(body, { attributes: true, attributeFilter: ["class"] });
    collapse.addEventListener("click", () => {
      open(false);
      compact = !compact;
      save("madic-cric-sidebar", compact ? "collapsed" : "expanded");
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
      if (!e.composedPath().includes(tools)) open(false);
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
      theme = read("madic-admin-theme", theme);
      if (!["system", "light", "dark"].includes(theme)) theme = "system";
      render();
    };
    window.addEventListener("focus", refreshTheme);
    window.addEventListener("pageshow", refreshTheme);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refreshTheme();
    });
    new MutationObserver(() => {
      if (root.lang !== renderedLanguage) render();
    }).observe(root, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    window.addEventListener("storage", (e) => {
      if (
        e.key === null ||
        ["madic-cric-sidebar", "madic-admin-theme"].includes(e.key)
      ) {
        compact = read("madic-cric-sidebar", "expanded") === "collapsed";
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
