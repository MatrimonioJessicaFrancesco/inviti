(function () {
  if (typeof CONFIG === "undefined") {
    console.error("CONFIG non trovato: verifica che config.js sia caricato prima di app.js.");
    return;
  }

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = value;
    }
  };

  const setLink = (id, url) => {
    const el = document.getElementById(id);
    if (el && url) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener";
    }
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const escapeAttr = (str) => escapeHtml(str).replace(/'/g, "&#39;");

  // Brand e footer (presenti sia in index.html che in rsvp.html)
  const brandTitle = CONFIG.sposi?.nomi || "Invito";
  setText("nav-brand", brandTitle);
  setText("footer-brand", brandTitle);

  // Se siamo su index.html
  if (document.getElementById("view-story")) {
    document.title = `${brandTitle} — Invito`;
    setText("sposi-data", CONFIG.sposi?.data || "");
    setText("sposi-nomi", brandTitle);
    setText("sposi-sottotitolo", CONFIG.sposi?.sottotitolo || "Ci sposiamo!");
    setText("sposi-intro", CONFIG.sposi?.intro || "");
    setText("sposi-chiusura", CONFIG.sposi?.chiusura || "");

    const secPresentazione = document.getElementById("sec-presentazione");
    if (secPresentazione && CONFIG.sposi?.mostraImmagineHero && CONFIG.sposi?.immagineHero) {
      let img = secPresentazione.querySelector(".hero-flowers");
      if (!img) {
        img = document.createElement("img");
        img.className = "hero-flowers";
        img.alt = `Composizione per ${brandTitle}`;
        secPresentazione.appendChild(img);
      }
      img.src = CONFIG.sposi.immagineHero;
    }

    setText("cerimonia-orario", CONFIG.cerimonia?.orario || "");
    setText("cerimonia-luogo", CONFIG.cerimonia?.luogo || "");
    setText("cerimonia-indirizzo", CONFIG.cerimonia?.indirizzo || "");
    setLink("cerimonia-mappa", CONFIG.cerimonia?.maps || "#");

    setText("ricevimento-orario", CONFIG.ricevimento?.orario || "");
    setText("ricevimento-luogo", CONFIG.ricevimento?.luogo || "");
    setText("ricevimento-indirizzo", CONFIG.ricevimento?.indirizzo || "");
    setLink("ricevimento-mappa", CONFIG.ricevimento?.maps || "#");

    const timelineContainer = document.getElementById("timeline-container");
    if (timelineContainer && Array.isArray(CONFIG.timeline)) {
      timelineContainer.innerHTML = CONFIG.timeline
        .map(
          (item) => `
            <div class="timeline-item">
              <span class="timeline-time">${escapeHtml(item.orario || "")}</span>
              <div class="timeline-content">
                <h3>${escapeHtml(item.titolo || "")}</h3>
                <p>${escapeHtml(item.descrizione || "")}</p>
              </div>
            </div>
          `
        )
        .join("");
    }

    setText("alloggi-intro", CONFIG.alloggi?.intro || "");
    const alloggiContainer = document.getElementById("alloggi-container");
    if (alloggiContainer && Array.isArray(CONFIG.alloggi?.strutture)) {
      alloggiContainer.innerHTML = CONFIG.alloggi.strutture
        .map(
          (s) => `
            <div class="alloggio-card">
              <h3>${escapeHtml(s.nome || "")}</h3>
              <p class="detail-address">${escapeHtml(s.indirizzo || "")}</p>
              <p>${escapeHtml(s.note || "")}</p>
              ${
                s.link
                  ? `<a href="${escapeAttr(s.link)}" class="text-link" target="_blank" rel="noopener">${escapeHtml(s.testoLink || "Visita il sito →")}</a>`
                  : ""
              }
            </div>
          `
        )
        .join("");
    }

    setText("regalo-titolo", CONFIG.regalo?.titolo || "Lista di nozze");
    setText("regalo-messaggio", CONFIG.regalo?.messaggio || "");
    setText("regalo-intestatario", CONFIG.regalo?.intestatario || "");
    setText("regalo-iban", CONFIG.regalo?.iban || "");

    setText("rsvp-titolo-home", CONFIG.rsvp?.titolo || "Conferma Presenza");
    setText(
      "rsvp-descrizione-home",
      CONFIG.rsvp?.descrizioneHome || "Apri la pagina dedicata per confermare la presenza."
    );
    setText("rsvp-cta-home", CONFIG.rsvp?.testoBottoneHome || "Vai alla pagina RSVP →");
  }

  // Se siamo su rsvp.html
  const form = document.getElementById("rsvpForm");
  if (form) {
    const titoloRsvp = CONFIG.rsvp?.titolo || "Conferma Presenza";
    document.title = `${titoloRsvp} — ${brandTitle}`;
    setText("rsvp-titolo", titoloRsvp);

    const menuOpzioni =
      Array.isArray(CONFIG.rsvp?.menuOpzioni) && CONFIG.rsvp.menuOpzioni.length
        ? CONFIG.rsvp.menuOpzioni
        : ["Carne", "Pesce", "Vegetariano"];

    let contatorePartecipanti = 0;

    window.aggiungiPartecipante = function () {
      contatorePartecipanti += 1;
      const lista = document.getElementById("lista-partecipanti");
      if (!lista) return;

      const box = document.createElement("div");
      box.className = "partecipante-box";
      box.dataset.id = String(contatorePartecipanti);

      const optionsHtml = menuOpzioni
        .map((opt) => `<option value="${escapeAttr(opt)}">${escapeHtml(opt)}</option>`)
        .join("");

      box.innerHTML = `
        ${contatorePartecipanti > 1 ? `<button type="button" class="btn-remove" onclick="rimuoviPartecipante(this)">Rimuovi</button>` : ""}
        <div class="field">
          <label>Nome partecipante ${contatorePartecipanti}</label>
          <input type="text" class="p-nome" required placeholder="Es. Giulia Bianchi">
        </div>
        <div class="field">
          <label>Preferenza menu</label>
          <select class="p-menu">${optionsHtml}</select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>Allergie o intolleranze</label>
          <input type="text" class="p-allergie" placeholder="Opzionale">
        </div>
      `;
      lista.appendChild(box);
    };

    window.rimuoviPartecipante = function (btn) {
      const box = btn.closest(".partecipante-box");
      if (box) box.remove();
    };

    window.gestisciPresenza = function () {
      const presenza = document.getElementById("presenza")?.value;
      const sezione = document.getElementById("sezione-partecipanti");
      if (!sezione) return;
      const isPresente = presenza === "Sì";
      sezione.classList.toggle("hidden", !isPresente);
      sezione.querySelectorAll(".p-nome").forEach((input) => {
        input.required = isPresente;
      });
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = document.getElementById("btnInvia");
      const presenza = document.getElementById("presenza").value;
      const partecipanti = [];

      if (presenza === "Sì") {
        document.querySelectorAll("#lista-partecipanti .partecipante-box").forEach((box) => {
          partecipanti.push({
            nome: box.querySelector(".p-nome")?.value.trim() || "",
            menu: box.querySelector(".p-menu")?.value || "",
            allergie: box.querySelector(".p-allergie")?.value.trim() || ""
          });
        });
      }

      const payload = {
        gruppo: document.getElementById("gruppo").value.trim(),
        presenza,
        partecipanti,
        note: document.getElementById("note").value.trim(),
        timestamp: new Date().toISOString()
      };

      if (!CONFIG.SCRIPT_URL || CONFIG.SCRIPT_URL.startsWith("INSERISCI_QUI")) {
        mostraStato("error", "Configura prima CONFIG.SCRIPT_URL in config.js per salvare le risposte.");
        return;
      }

      btn.disabled = true;
      try {
        await fetch(CONFIG.SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        mostraStato("success", "Grazie! La tua conferma è stata registrata.");
        form.reset();
        document.getElementById("lista-partecipanti").innerHTML = "";
        contatorePartecipanti = 0;
        window.aggiungiPartecipante();
        window.gestisciPresenza();
      } catch (err) {
        mostraStato("error", "Errore durante l'invio. Riprova tra qualche istante.");
      } finally {
        btn.disabled = false;
      }
    });

    function mostraStato(tipo, messaggio) {
      const statusEl = document.getElementById("status");
      if (!statusEl) return;
      statusEl.className = tipo;
      statusEl.textContent = messaggio;
      statusEl.classList.remove("hidden");
    }

    window.aggiungiPartecipante();
    window.gestisciPresenza();
  }

  // Parallasse leggera su .hero-flowers se presente
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const img = document.querySelector(".hero-flowers");
        if (img) {
          const offset = Math.min(48, Math.max(-24, window.scrollY * 0.08));
          img.style.setProperty("--parallax-y", `${offset}px`);
        }
        ticking = false;
      });
    },
    { passive: true }
  );
})();
