(() => {
  "use strict";
  const cfg = window.MADIC_CONFIG;
  const msg = document.getElementById("cricMessage");
  // Fenetre modale legere, accessible et refermable, sans changement HTML.
  let popup = null;
  let popupText = null;
  let popupTitle = null;
  let previousFocus = null;
  const closePopup = () => {
    if (!popup || popup.hidden) return;
    popup.hidden = true;
    document.body.style.overflow = popup.dataset.previousOverflow || "";
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  };
  const ensurePopup = () => {
    if (popup) return;
    popup = document.createElement("div");
    popup.className = "madic-cric-overlay";
    popup.hidden = true;
    popup.innerHTML = `<section class="madic-cric-dialog" role="dialog" aria-modal="true" aria-labelledby="madicCricDialogTitle" aria-describedby="madicCricDialogText"><button type="button" class="madic-cric-x" aria-label="Fermer la fenêtre">×</button><h2 id="madicCricDialogTitle"></h2><p id="madicCricDialogText"></p><button type="button" class="madic-cric-ok">Fermer</button></section>`;
    document.body.appendChild(popup);
    popupTitle = popup.querySelector("h2");
    popupText = popup.querySelector("p");
    popup
      .querySelectorAll("button")
      .forEach((b) => b.addEventListener("click", closePopup));
    popup.addEventListener("click", (e) => {
      if (e.target === popup) closePopup();
    });
    document.addEventListener("keydown", (e) => {
      if (popup.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closePopup();
      }
      if (e.key === "Tab") {
        const buttons = [...popup.querySelectorAll("button")];
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  };
  const openPopup = (message, title = "Information MADIC") => {
    ensurePopup();
    previousFocus = document.activeElement;
    popupTitle.textContent = title;
    popupText.textContent = message;
    popup.dataset.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    popup.hidden = false;
    popup.querySelector(".madic-cric-x").focus();
  };
  const show = (s) => {
    if (msg) msg.textContent = s;
    if (
      document.body.dataset.page === "cric-signup" &&
      s &&
      !s.startsWith("Demande déjà enregistrée") &&
      !s.startsWith("Permis CRIC confirmé automatiquement")
    ) {
      openPopup(
        s,
        /^Erreur|non confirm|refus|invalide/i.test(s)
          ? "Résultat de la vérification CRIC"
          : "Information sur votre demande CRIC",
      );
    }
  };
  if (!cfg?.url || !cfg?.anonKey || !window.supabase) {
    show("Configuration Supabase manquante.");
    return;
  }
  const db = window.getMadicSupabase();
  const page = document.body.dataset.page;
  if (page === "cric-signup") {
    const guideButton = document.createElement("button");
    guideButton.type = "button";
    guideButton.className = "madic-cric-guide";
    guideButton.textContent = "ⓘ Guide de vérification CRIC";
    guideButton.addEventListener("click", () =>
      openPopup(
        "1. Saisissez votre nom complet et votre numéro de permis CRIC.\n" +
          "2. Cliquez sur « Vérifier mon permis CRIC ». MADIC consulte le registre officiel du CCIC.\n" +
          "3. Si le permis est confirmé, enregistrez vos coordonnées professionnelles.\n" +
          "4. MADIC examine votre identité dans la page administrative de validation.\n\n" +
          "Si le permis n’est pas confirmé, vérifiez les informations saisies. Vous pouvez fermer cette fenêtre à tout moment.",
        "Guide d'inscription CRIC",
      ),
    );
    const heading = document.querySelector("main h1");
    if (heading) heading.insertAdjacentElement("afterend", guideButton);
    const nameInput = document.getElementById("cricName");
    const licenseInput = document.getElementById("cricLicense");
    const verifyButton = document.getElementById("cricVerify");
    const checkButton = document.getElementById("cricCheckStatus");
    const contactStep = document.getElementById("cricContactStep");
    const contactForm = document.getElementById("cricContactForm");
    const contactFields = document.getElementById("cricContactFields");
    const contactPhone = document.getElementById("cricContactPhone");
    const contactAddress = document.getElementById("cricContactAddress");
    const contactStatus = document.getElementById("cricContactStatus");
    const key = "madic_cric_prevalidation_v1";
    let contactMessage = null;
    const renderContactStatus = () => {
      const english = document.documentElement.lang.startsWith("en");
      contactStatus.textContent = contactMessage?.[english ? 1 : 0] || "";
    };
    const setContactStatus = (fr, en) => {
      contactMessage = [fr, en];
      renderContactStatus();
    };
    new MutationObserver(renderContactStatus).observe(
      document.documentElement,
      {
        attributes: true,
        attributeFilter: ["lang"],
      },
    );
    const invoke = async (body) => {
      const { data, error } = await db.functions.invoke(
        "madic-verify-cric-license",
        { body },
      );
      if (error) {
        let message = "La vérification du permis a échoué.";
        try {
          const payload = await error.context?.clone()?.json();
          if (payload?.error) message = payload.error;
        } catch (_) {}
        throw new Error(message);
      }
      if (data?.error) throw new Error(data.error);
      return data;
    };
    const getSaved = () => {
      try {
        return JSON.parse(localStorage.getItem(key) || "null");
      } catch {
        return null;
      }
    };
    const revealContact = (saved, focus = false) => {
      contactStep.hidden = false;
      contactForm.hidden = saved.contactsSaved === true;
      if (saved.contactsSaved) {
        setContactStatus(
          "Vos coordonnées professionnelles sont enregistrées. Merci pour votre patience pendant que nous validons les renseignements fournis.",
          "Your professional contact details have been saved. Thank you for your patience while we verify your information.",
        );
      } else {
        setContactStatus("", "");
      }
      if (focus) document.getElementById("cricContactTitle").focus();
    };
    const saved = getSaved();
    if (saved?.token && saved.name && saved.license) {
      nameInput.value = saved.name;
      licenseInput.value = saved.license;
      checkButton.hidden = false;
      if (typeof saved.contactsSaved === "boolean") revealContact(saved);
    }
    const invalidate = () => {
      localStorage.removeItem(key);
      checkButton.hidden = true;
      contactStep.hidden = true;
      contactForm.reset();
      setContactStatus("", "");
    };
    nameInput.addEventListener("input", invalidate);
    licenseInput.addEventListener("input", invalidate);
    verifyButton.addEventListener("click", async () => {
      const name = nameInput.value.trim().replace(/\s+/g, " ");
      const license = licenseInput.value.trim().toUpperCase();
      if (name.length < 3 || !/^R\d{6,}$/.test(license)) {
        show("Saisissez un nom complet et un numéro CRIC valide.");
        return;
      }
      verifyButton.disabled = true;
      checkButton.disabled = true;
      nameInput.readOnly = true;
      licenseInput.readOnly = true;
      try {
        const data = await invoke({
          action: "request",
          full_name: name,
          license_number: license,
        });
        if (
          data.verified !== true ||
          data.registry_verified !== true ||
          data.status !== "pending" ||
          !data.token ||
          data.registry?.registry_license !== license
        )
          throw Error("La vérification officielle n’a pas été confirmée.");
        const request = {
          name,
          license,
          token: data.token,
          contactsSaved: false,
        };
        localStorage.setItem(key, JSON.stringify(request));
        contactForm.reset();
        checkButton.hidden = false;
        msg.textContent = "";
        revealContact(request, true);
      } catch (e) {
        show("Erreur : " + e.message);
      } finally {
        verifyButton.disabled = false;
        checkButton.disabled = false;
        nameInput.readOnly = false;
        licenseInput.readOnly = false;
      }
    });
    checkButton.addEventListener("click", async () => {
      const saved = getSaved();
      if (
        !saved?.token ||
        saved.name !== nameInput.value.trim().replace(/\s+/g, " ") ||
        saved.license !== licenseInput.value.trim().toUpperCase()
      ) {
        show("Effectuez une nouvelle vérification.");
        return;
      }
      checkButton.disabled = true;
      try {
        const data = await invoke({ action: "status", token: saved.token });
        if (getSaved()?.token !== saved.token) return;
        if (data.status === "expired") {
          invalidate();
          show("La demande est expirée. Vérifiez de nouveau votre permis.");
          return;
        }
        if (
          data.full_name !== saved.name ||
          data.license_number !== saved.license
        )
          throw Error("Référence incohérente.");
        if (data.status === "pending" && data.registry_verified === true) {
          revealContact(saved);
        } else if (!saved.contactsSaved) {
          contactStep.hidden = true;
        }
        const labels = {
          pending: "en attente de validation administrative",
          approved: "validée par MADIC (sans compte créé)",
          rejected: "refusée",
          expired: "expirée",
        };
        show(
          "Demande CRIC : " +
            (labels[data.status] || data.status) +
            ". Aucun compte n’est créé sur cette page.",
        );
      } catch (e) {
        show("Erreur : " + e.message);
      } finally {
        checkButton.disabled = false;
      }
    });
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const request = getSaved();
      if (
        !request?.token ||
        request.contactsSaved ||
        contactStep.hidden ||
        contactFields.disabled
      )
        return;
      const email = document.getElementById("cricContactEmail").value.trim();
      const phone = contactPhone.value.trim();
      const address = contactAddress.value.trim();
      const validPhone = phone.replace(/[^0-9]/g, "").length >= 7;
      if (!validPhone || address.length < 5) {
        setContactStatus(
          "Vérifiez le numéro de téléphone et indiquez une adresse professionnelle complète.",
          "Check the phone number and enter a complete business address.",
        );
        (validPhone ? contactAddress : contactPhone).focus();
        return;
      }
      contactFields.disabled = true;
      verifyButton.disabled = true;
      setContactStatus("Enregistrement en cours…", "Saving…");
      try {
        const { data, error } = await db.rpc(
          "madic_save_cric_prevalidation_contact",
          {
            p_token: request.token,
            p_email: email,
            p_phone: phone,
            p_address: address,
          },
        );
        if (getSaved()?.token !== request.token) return;
        if (error || data !== true) throw new Error("Contact save failed");
        request.contactsSaved = true;
        localStorage.setItem(key, JSON.stringify(request));
        contactForm.reset();
        revealContact(request, true);
      } catch {
        if (getSaved()?.token === request.token) {
          setContactStatus(
            "Impossible d’enregistrer vos coordonnées. Vérifiez le statut de votre demande ou réessayez.",
            "Unable to save your contact details. Check your request status or try again.",
          );
        }
      } finally {
        contactFields.disabled = false;
        verifyButton.disabled = false;
      }
    });
    document
      .getElementById("cricSignup")
      .addEventListener("submit", (e) => e.preventDefault());
  }
  if (page === "cric-approval") {
    (async () => {
      const {
        data: { user },
      } = await db.auth.getUser();
      if (!user) {
        location.replace("connexion.html");
        return;
      }
      const { data: isOwner, error: oe } = await db.rpc("madic_is_super_admin");
      if (oe || isOwner !== true) {
        show("Accès réservé au super administrateur MADIC.");
        return;
      }
      const approvalMain = document.getElementById("cricApprovalMain");
      if (approvalMain) approvalMain.hidden = false;
      async function refresh() {
        const { data, error } = await db
          .from("madic_cric_applications")
          .select(
            "user_id,full_name,license_number,professional_email,status,created_at",
          )
          .order("created_at", { ascending: false });
        if (error) {
          show(error.message);
          return;
        }
        const body = document.getElementById("cricApplications");
        body.replaceChildren();
        if (!data.length) {
          const tr = body.insertRow();
          tr.insertCell().colSpan = 5;
          tr.cells[0].textContent = "Aucune demande visible.";
          return;
        }
        for (const item of data) {
          const tr = body.insertRow();
          [
            item.full_name,
            item.license_number,
            item.professional_email,
            item.status,
          ].forEach((x) => (tr.insertCell().textContent = x));
          const cell = tr.insertCell();
          if (item.status !== "pending") {
            cell.textContent = "Traitée";
            continue;
          }
          for (const [label, approve] of [
            ["Approuver", true],
            ["Refuser", false],
          ]) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.className = "secondary";
            button.addEventListener("click", async () => {
              if (
                !confirm(
                  `${label} la demande de ${item.full_name} (${item.license_number}) ?`,
                )
              )
                return;
              if (approve) {
                const registryUrl =
                  "https://registre.college-ic.ca/Public-Register-FR/RCIC_Search.aspx";
                const confirmed = window.prompt(
                  "Avant approbation, consultez le registre officiel du CCIC :\n" +
                    registryUrl +
                    "\n\n" +
                    "Vérifiez le numéro, le nom et le statut professionnel.\n" +
                    "Si et seulement si ces éléments correspondent, saisissez exactement le numéro " +
                    item.license_number +
                    " pour confirmer :",
                  "",
                );
                if (confirmed === null) return;
                if (
                  confirmed.trim().toUpperCase() !==
                  item.license_number.trim().toUpperCase()
                ) {
                  show(
                    "Approbation annulée : vérification du registre non confirmée.",
                  );
                  return;
                }
              }
              const note = prompt("Note interne (facultative) :") ?? "";
              button.disabled = true;
              const { error } = await db.rpc("madic_review_cric", {
                p_user_id: item.user_id,
                p_approve: approve,
                p_note: note,
              });
              if (error) show("Erreur : " + error.message);
              else {
                show("Décision enregistrée.");
                await refresh();
              }
              button.disabled = false;
            });
            cell.append(button, document.createTextNode(" "));
          }
        }
      }
      await refresh();
    })();
  }
})();

/* Source : madic-i18n-login.js */
(() => {
  "use strict";
  const dict = {
    "signup.client.title": {
      fr: "Accès client sur invitation | MADIC PORTAIL",
      en: "Invitation-only client access | MADIC PORTAL",
    },
    "signup.client.navlogin": { fr: "Connexion client", en: "Client sign-in" },
    "signup.client.navcric": { fr: "Accès CRIC", en: "RCIC access" },
    "signup.client.eyebrow": { fr: "Espace client", en: "Client portal" },
    "signup.client.heading": {
      fr: "Accès sur invitation uniquement",
      en: "Invitation-only access",
    },
    "signup.client.p1": {
      fr: "La création et l’activation de votre accès sont gérées exclusivement par votre consultant réglementé en immigration canadienne (CRIC).",
      en: "Your account access is created and activated exclusively by your Regulated Canadian Immigration Consultant (RCIC).",
    },
    "signup.client.p2": {
      fr: "Pour obtenir votre invitation, veuillez communiquer directement avec votre CRIC.",
      en: "To receive an invitation, please contact your RCIC directly.",
    },
    "signup.client.existing": {
      fr: "Vous disposez déjà d’un accès activé ?",
      en: "Already have an active account?",
    },
    "signup.client.signin": { fr: "Connectez-vous", en: "Sign in" },
    "signup.client.footer": {
      fr: "© MADIC PORTAIL · Plateforme professionnelle",
      en: "© MADIC PORTAL · Professional platform",
    },
    "signup.cric.title": {
      fr: "Inscription CRIC | MADIC",
      en: "RCIC registration | MADIC",
    },
    "signup.cric.brand": { fr: "PORTAIL", en: "PORTAL" },
    "signup.cric.nav": { fr: "Connexion CRIC", en: "RCIC sign-in" },
    "signup.cric.eyebrow": {
      fr: "ESPACE PROFESSIONNEL",
      en: "PROFESSIONAL PORTAL",
    },
    "signup.cric.heading": {
      fr: "Demande d’accès CRIC",
      en: "RCIC access request",
    },
    "signup.cric.description": {
      fr: "Vérifiez votre permis, puis enregistrez vos coordonnées professionnelles pour l’examen de votre demande par MADIC.",
      en: "Verify your licence, then save your professional contact details so MADIC can review your request.",
    },
    "signup.cric.name": { fr: "Nom complet", en: "Full name" },
    "signup.cric.license": {
      fr: "Numéro de permis CRIC",
      en: "RCIC licence number",
    },
    "signup.cric.register": {
      fr: "registre officiel du CCIC",
      en: "official CICC public register",
    },
    "signup.cric.verifyintro": {
      fr: "Vérification du nom, du numéro et du statut professionnel dans le",
      en: "Verify the name, licence number and professional status in the",
    },
    "signup.cric.verify": {
      fr: "Vérifier mon permis CRIC",
      en: "Verify my RCIC licence",
    },
    "signup.cric.status": {
      fr: "Vérifier le statut de ma demande",
      en: "Check my request status",
    },
    "signup.cric.contact.title": {
      fr: "Information sur votre demande CRIC",
      en: "Information about your RCIC request",
    },
    "signup.cric.contact.verified": {
      fr: "Permis vérifié dans le registre officiel CCIC. La demande est enregistrée pour examen administratif MADIC. Aucun compte n’a été créé.",
      en: "Your licence was verified in the official CICC register. Your request was recorded for MADIC’s administrative review. No account was created.",
    },
    "signup.cric.contact.legend": {
      fr: "Coordonnées professionnelles",
      en: "Professional contact details",
    },
    "signup.cric.contact.email": {
      fr: "Courriel professionnel",
      en: "Professional email",
    },
    "signup.cric.contact.phone": {
      fr: "Numéro de téléphone",
      en: "Phone number",
    },
    "signup.cric.contact.address": {
      fr: "Adresse professionnelle",
      en: "Business address",
    },
    "signup.cric.contact.save": {
      fr: "Enregistrer mes coordonnées",
      en: "Save my contact details",
    },
    "common.brand.portal": { fr: "PORTAIL", en: "PORTAL" },
    "client.login.madic_portail_acc_s_client_sur_invitation": {
      fr: "© MADIC PORTAIL · Accès client sur invitation",
      en: "© MADIC PORTAL · Invitation-only client access",
    },
    "client.login.acc_dez_vos_dossiers_et_vos_documents": {
      fr: "Accédez à vos dossiers et à vos documents.",
      en: "Access your cases and documents.",
    },
    "client.login.mot_de_passe_oubli": {
      fr: "Mot de passe oublié ?",
      en: "Forgot password?",
    },
    "client.login.espace_client_madic": {
      fr: "Espace client MADIC",
      en: "MADIC client portal",
    },
    "client.login.acc_s_professionnel": {
      fr: "Accès professionnel",
      en: "Professional access",
    },
    "client.login.consultant_cric": {
      fr: "Consultant CRIC ?",
      en: "RCIC consultant?",
    },
    "client.login.mot_de_passe": { fr: "Mot de passe", en: "Password" },
    "client.login.se_connecter": { fr: "Se connecter", en: "Sign in" },
    "client.login.acc_s_cric": { fr: "Accès CRIC", en: "RCIC access" },
    "client.login.mon_espace": { fr: "Mon espace", en: "My portal" },
    "client.login.connexion": { fr: "Connexion", en: "Sign in" },
    "client.login.courriel": { fr: "Courriel", en: "Email" },
    "cric.login.mad_immigration_canadienne_portail_client_s_curis": {
      fr: "© MAD Immigration Canadienne · Portail client sécurisé",
      en: "© MAD Immigration Canadienne · Secure client portal",
    },
    "cric.login.demander_un_acc_s_professionnel": {
      fr: "Demander un accès professionnel",
      en: "Request professional access",
    },
    "cric.login.espace_professionnel_cric": {
      fr: "ESPACE PROFESSIONNEL CRIC",
      en: "RCIC PROFESSIONAL PORTAL",
    },
    "cric.login.nouveau_consultant_cric": {
      fr: "Nouveau consultant CRIC ?",
      en: "New RCIC consultant?",
    },
    "cric.login.mot_de_passe_oubli": {
      fr: "Mot de passe oublié ?",
      en: "Forgot password?",
    },
    "cric.login.mon_espace_cric": {
      fr: "Mon espace CRIC",
      en: "My RCIC portal",
    },
    "cric.login.mot_de_passe": { fr: "Mot de passe", en: "Password" },
    "cric.login.se_connecter": { fr: "Se connecter", en: "Sign in" },
    "cric.login.inscription": { fr: "Inscription", en: "Register" },
    "cric.login.connexion": { fr: "Connexion", en: "Sign in" },
    "cric.login.courriel": { fr: "Courriel", en: "Email" },
    "common.password.show": { fr: "Afficher", en: "Show" },
    "common.password.hide": { fr: "Masquer", en: "Hide" },
    "client.notice": {
      fr: "Accès client sur invitation uniquement. Votre consultant CRIC doit vous inviter et activer votre accès avant votre première connexion.",
      en: "Client access is by invitation only. Your RCIC consultant must invite you and activate your access before your first sign-in.",
    },
    "cric.description": {
      fr: "Connectez-vous à votre espace professionnel et gérez uniquement les clients de votre cabinet.",
      en: "Sign in to your professional portal and manage only your firm’s clients.",
    },
  };
  const supported = new Set(["fr", "en"]);
  let language = "fr";
  // An explicit invitation URL language takes priority over browser preferences.
  const urlLanguage = new URLSearchParams(location.search).get("lang");
  if (supported.has(urlLanguage)) {
    language = urlLanguage;
  } else {
    try {
      const stored = localStorage.getItem("madic_ui_language");
      if (supported.has(stored)) language = stored;
    } catch {}
  }
  function apply(lang) {
    language = supported.has(lang) ? lang : "fr";
    document.documentElement.lang = language === "fr" ? "fr-CA" : "en-CA";
    const pageTitle = document.querySelector(
      "title[data-i18n], title[data-fr][data-en]",
    );
    if (pageTitle) {
      const t = dict[pageTitle.dataset.i18n];
      if (t) document.title = t[language];
      else if (pageTitle.dataset[language])
        document.title = pageTitle.dataset[language];
    }
    // Keep the shared footer in sync when the visitor changes FR/EN.
    document
      .querySelectorAll(".madic-footer [data-fr][data-en]")
      .forEach((el) => {
        el.textContent = el.dataset[language];
      });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const t = dict[el.getAttribute("data-i18n")];
      if (t && t[language] !== undefined) el.textContent = t[language];
    });
    document
      .querySelectorAll(".madic-lang-switch [data-lang]")
      .forEach((el) =>
        el.setAttribute("aria-pressed", String(el.dataset.lang === language)),
      );
    updatePasswordToggle();
    try {
      localStorage.setItem("madic_ui_language", language);
    } catch {}
  }
  function updatePasswordToggle() {
    const button = document.getElementById("password-toggle");
    const input = document.getElementById("password");
    if (!button || !input) return;
    const visible = input.type === "text";
    const key = visible ? "common.password.hide" : "common.password.show";
    const label = dict[key][language];
    const span = button.querySelector("span");
    if (span) {
      span.dataset.i18n = key;
      span.textContent = label;
    }
    button.setAttribute("aria-pressed", String(visible));
    button.setAttribute(
      "aria-label",
      visible
        ? language === "fr"
          ? "Masquer le mot de passe"
          : "Hide password"
        : language === "fr"
          ? "Afficher le mot de passe"
          : "Show password",
    );
  }
  function init() {
    const button = document.getElementById("password-toggle");
    const input = document.getElementById("password");
    if (button && input)
      button.addEventListener("click", () => {
        input.type = input.type === "password" ? "text" : "password";
        updatePasswordToggle();
      });
    document
      .querySelectorAll(".madic-lang-switch [data-lang]")
      .forEach((el) =>
        el.addEventListener("click", () => apply(el.dataset.lang)),
      );
    apply(language);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();

/* Source : madic-footer.js */
/* Footer commun MADIC : traduction des libellés sur les pages sans gestionnaire FR/EN. */
(function () {
  "use strict";
  function apply(lang) {
    lang = lang === "en" ? "en" : "fr";
    document
      .querySelectorAll(".madic-footer [data-fr][data-en]")
      .forEach(function (el) {
        el.textContent = el.getAttribute("data-" + lang);
      });
  }
  var lang = "fr";
  try {
    lang =
      new URLSearchParams(location.search).get("lang") ||
      localStorage.getItem("madic-lang") ||
      "fr";
  } catch (e) {}
  apply(lang);
  window.addEventListener("storage", function (e) {
    if (e.key === "madic-lang") apply(e.newValue);
  });
})();

(() => {
  const panel = document.getElementById("cricOnboarding");
  if (!panel) return;
  const byId = (id) => document.getElementById(id);
  const tokenKey = "madic-professional-invitation";
  const fragment = new URLSearchParams(location.hash.slice(1));
  const incoming = fragment.get("invitation");
  if (incoming && /^[a-f0-9]{64}$/.test(incoming)) {
    localStorage.setItem(tokenKey, incoming);
    history.replaceState(null, "", location.pathname + location.search);
  }
  let token = localStorage.getItem(tokenKey);
  const requested = new URLSearchParams(location.search).has("continuer");
  if (!token && !requested) return;

  document.getElementById("cricSignup").closest("section").hidden = true;
  panel.hidden = false;
  const db = window.getMadicSupabase();
  const auth = byId("cricOnboardingAuth");
  const resume = byId("cricOnboardingResume");
  const switchAccount = byId("cricOnboardingSwitch");
  const form = byId("cricOnboardingDocument");
  const status = byId("cricOnboardingStatus");
  let busy = false,
    userId,
    message;
  const say = (fr, en) => {
    message = [fr, en];
    status.textContent =
      message[document.documentElement.lang.startsWith("en") ? 1 : 0];
  };
  const localize = () => {
    const lang = document.documentElement.lang.startsWith("en") ? "en" : "fr";
    panel.querySelectorAll("[data-fr][data-en]").forEach((element) => {
      element.textContent = element.dataset[lang];
    });
    if (message) say(...message);
  };
  localize();
  new MutationObserver(localize).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  const checked = (result) => {
    if (result.error) throw result.error;
    return result.data;
  };
  async function run(task) {
    if (busy) return;
    busy = true;
    const controls = [...panel.querySelectorAll("button")];
    controls.forEach((button) => {
      button.disabled = true;
    });
    try {
      await task();
    } catch {
      say(
        "Impossible de poursuivre. Vérifiez que vous êtes connecté avec le courriel invité et que votre lien est valide.",
        "Unable to continue. Check that you are signed in with the invited email and that the link is valid.",
      );
    } finally {
      busy = false;
      controls.forEach((button) => {
        button.disabled = false;
      });
    }
  }
  async function fillSession() {
    const { session } = checked(await db.auth.getSession());
    auth.hidden = !!session;
    resume.hidden = switchAccount.hidden = !session;
    if (session && document.visibilityState === "visible") {
      say(
        "Cliquez sur Continuer pour ouvrir votre dossier d’inscription.",
        "Select Continue to open your registration.",
      );
    } else if (!session && requested && !token) {
      say(
        "Si votre demande n’est pas encore associée, ouvrez le lien d’invitation MADIC reçu par courriel.",
        "If your application is not linked yet, open the MADIC invitation link from your email.",
      );
    }
  }
  async function proceed() {
    if (!(await window.madicRequireMfa(db))) return;
    const { user } = checked(await db.auth.getUser());
    userId = user.id;
    if (token) {
      checked(await db.rpc("madic_claim_cric_onboarding", { p_token: token }));
      localStorage.removeItem(tokenKey);
      token = null;
      const next = new URL(location.href);
      next.searchParams.set("continuer", "1");
      next.searchParams.set(
        "lang",
        document.documentElement.lang.startsWith("en") ? "en" : "fr",
      );
      next.hash = "";
      history.replaceState(null, "", next.pathname + next.search);
    }
    const step = checked(await db.rpc("madic_my_cric_identity"));
    resume.hidden = true;
    form.hidden = step !== "required";
    if (step === "required")
      say(
        "Déposez une pièce d’identité pour poursuivre.",
        "Submit photo identification to continue.",
      );
    else if (step === "submitted")
      say(
        "Pièce reçue. Votre demande est en attente d’examen.",
        "ID received. Your application is awaiting review.",
      );
    else if (step === "approved")
      say(
        "Votre demande est approuvée. Ouvrez votre espace CRIC.",
        "Your application is approved. Open your RCIC portal.",
      );
    else if (step === "rejected")
      say(
        "Votre demande a été refusée. Communiquez avec MADIC.",
        "Your application was declined. Contact MADIC.",
      );
    else if (step === "verified")
      say(
        "Identité vérifiée. Consultez votre espace CRIC pour la décision.",
        "Identity verified. Check your RCIC portal for the decision.",
      );
    else if (step === "refused")
      say(
        "La pièce n’a pas été acceptée. Communiquez avec MADIC.",
        "Your ID was not accepted. Contact MADIC.",
      );
    else
      say(
        "Aucun dossier d’invitation associé. Ouvrez le lien envoyé par MADIC.",
        "No invitation is linked to this account. Open the link from MADIC.",
      );
  }
  resume.addEventListener("click", () => run(proceed));
  switchAccount.addEventListener("click", () =>
    run(async () => {
      await db.auth.signOut({ scope: "local" });
      form.hidden = true;
      auth.reset();
      await fillSession();
    }),
  );
  auth.addEventListener("submit", (event) => {
    event.preventDefault();
    const signup = event.submitter?.value === "signup";
    run(async () => {
      const email = byId("onboardEmail").value.trim();
      const password = byId("onboardPassword").value;
      if (signup && !token) {
        say(
          "Ouvrez le lien d’invitation avant de créer un compte.",
          "Open the invitation link before creating an account.",
        );
        return;
      }
      let result;
      if (signup) {
        if (password.length < 8) {
          say(
            "Utilisez un mot de passe d’au moins huit caractères.",
            "Use a password of at least eight characters.",
          );
          return;
        }
        const allowed = checked(
          await db.rpc("madic_check_cric_onboarding", {
            p_token: token,
            p_email: email,
          }),
        );
        if (allowed !== true) {
          say(
            "Ce courriel ne correspond pas à une invitation valide.",
            "This email does not match a valid invitation.",
          );
          return;
        }
        const redirect = new URL("/inscription-cric.html", location.origin);
        redirect.searchParams.set("continuer", "1");
        redirect.searchParams.set(
          "lang",
          document.documentElement.lang.startsWith("en") ? "en" : "fr",
        );
        const emailRedirectTo = redirect.href;
        result = await db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo },
        });
      } else {
        result = await db.auth.signInWithPassword({ email, password });
      }
      const data = checked(result);
      auth.reset();
      if (!data.session) {
        say(
          "Confirmez votre courriel, puis revenez sur cette page ou rouvrez votre invitation.",
          "Confirm your email, then return to this page or reopen your invitation.",
        );
        return;
      }
      await fillSession();
      await proceed();
    });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run(async () => {
      const file = byId("onboardFile").files[0];
      if (
        !file ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size < 1 ||
        file.size > 8388608
      ) {
        say(
          "Choisissez une image JPG, PNG ou WebP de 8 Mo ou moins.",
          "Choose a JPG, PNG or WebP image up to 8 MB.",
        );
        return;
      }
      const bucket = db.storage.from("madic-cric-identity");
      const path = userId + "/photo";
      const existing = checked(await db.rpc("madic_my_cric_identity"));
      if (existing !== "required") {
        await proceed();
        return;
      }
      const selectedType = byId("onboardType").value;
      const upload = await bucket.upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (upload.error) {
        // Une autre session peut avoir déposé le fichier. Reprendre un dépôt
        // interrompu seulement si le candidat confirme quel fichier sera examiné.
        if (
          !["409", "Duplicate"].includes(
            String(upload.error.statusCode || upload.error.code || ""),
          ) &&
          !/already exists/i.test(upload.error.message || "")
        )
          throw upload.error;
        const english = document.documentElement.lang.startsWith("en");
        const confirmed = window.confirm(
          english
            ? "An image was already uploaded. Submit that image for review?"
            : "Une image est déjà déposée. Transmettre cette image pour examen ?",
        );
        if (!confirmed) return;
      }
      checked(
        await db.rpc("madic_submit_cric_identity", { p_type: selectedType }),
      );
      form.reset();
      form.hidden = true;
      say(
        "Pièce reçue. Votre demande est en attente d’examen.",
        "ID received. Your application is awaiting review.",
      );
    });
  });
  run(fillSession);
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
