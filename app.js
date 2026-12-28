(function () {
  if (typeof CONFIG === "undefined") {
    console.error("CONFIG mancante.");
    return;
  }

  const $ = (id) => document.getElementById(id);
  const text = (id, v) => {
    const el = $(id);
    if (el && v != null) el.textContent = v;
  };
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (m) => ({
      "&": "&",
      "<": "<",
      ">": ">",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));

  const brand = CONFIG.sposi?.nomi || "Invito";
  text("nav-brand", brand);
  text("footer-brand", brand);

  if ($("view-story")) {
    const { sposi = {}, cerimonia = {}, ricevimento = {}, alloggi = {}, regalo = {}, rsvp = {} } = CONFIG;
    document.title = `${brand} — Invito`;
    text("sposi-data", sposi.data);
    text("sposi-nomi", brand);
    text("sposi-sottotitolo", sposi.sottotitolo || "Ci sposiamo!");
    text("sposi-intro", sposi.intro);
    text("sposi-chiusura", sposi.chiusura);

    if (sposi.mostraImmagineHero && sposi.immagineHero && !$("sec-presentazione")?.querySelector(".hero-flowers")) {
      const img = Object.assign(document.createElement("img"), {
        className: "hero-flowers",
        src: sposi.immagineHero,
        alt: `Composizione per ${brand}`
      });
      $("sec-presentazione")?.appendChild(img);
    }

    [["cerimonia", cerimonia], ["ricevimento", ricevimento]].forEach(([k, d]) => {
      text(`${k}-orario`, d.orario);
      text(`${k}-luogo`, d.luogo);
      text(`${k}-indirizzo`, d.indirizzo);
      const link = $(`${k}-mappa`);
      if (link && d.maps) {
        link.href = d.maps;
        link.target = "_blank";
        link.rel = "noopener";
      }
    });

    if ($("timeline-container") && Array.isArray(CONFIG.timeline)) {
      $("timeline-container").innerHTML = CONFIG.timeline
        .map(
          (t) => `
        <div class="timeline-item">
          <span class="timeline-time">${esc(t.orario)}</span>
          <div class="timeline-content"><h3>${esc(t.titolo)}</h3><p>${esc(t.descrizione)}</p></div>
        </div>`
        )
        .join("");
    }

    text("alloggi-intro", alloggi.intro);
    if ($("alloggi-container") && Array.isArray(alloggi.strutture)) {
      $("alloggi-container").innerHTML = alloggi.strutture
        .map(
          (s) => `
        <div class="alloggio-card">
          <h3>${esc(s.nome)}</h3>
          <p class="detail-address">${esc(s.indirizzo)}</p>
          <p>${esc(s.note)}</p>
          ${s.link ? `<a href="${esc(s.link)}" class="text-link" target="_blank" rel="noopener">${esc(s.testoLink || "Visita il sito →")}</a>` : ""}
        </div>`
        )
        .join("");
    }

    text("regalo-titolo", regalo.titolo || "Lista di nozze");
    text("regalo-messaggio", regalo.messaggio);
    text("regalo-intestatario", regalo.intestatario);
    text("regalo-iban", regalo.iban);

    text("rsvp-titolo-home", rsvp.titolo || "Conferma Presenza");
    text("rsvp-descrizione-home", rsvp.descrizioneHome);
    text("rsvp-cta-home", rsvp.testoBottoneHome || "Vai alla pagina RSVP →");
  }

  const form = $("rsvpForm");
  if (form) {
    const rsvp = CONFIG.rsvp || {};
    const menu =
      Array.isArray(rsvp.menuOpzioni) && rsvp.menuOpzioni.length
        ? rsvp.menuOpzioni
        : ["Carne", "Pesce", "Vegetariano"];
    let count = 0;

    document.title = `${rsvp.titolo || "Conferma Presenza"} — ${brand}`;
    text("rsvp-titolo", rsvp.titolo || "Conferma Presenza");

    const setStatus = (cls, msg) => {
      const el = $("status");
      if (!el) return;
      el.className = cls;
      el.textContent = msg;
      el.classList.remove("hidden");
    };

    window.aggiungiPartecipante = () => {
      count += 1;
      const box = document.createElement("div");
      box.className = "partecipante-box";
      box.innerHTML = `
        ${count > 1 ? `<button type="button" class="btn-remove" onclick="rimuoviPartecipante(this)">Rimuovi</button>` : ""}
        <div class="field"><label>Nome partecipante ${count}</label><input type="text" class="p-nome" required placeholder="Es. Giulia Bianchi"></div>
        <div class="field"><label>Preferenza menu</label><select class="p-menu">${menu.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select></div>
        <div class="field" style="margin-bottom:0;"><label>Allergie o intolleranze</label><input type="text" class="p-allergie" placeholder="Opzionale"></div>`;
      $("lista-partecipanti")?.appendChild(box);
    };

    window.rimuoviPartecipante = (btn) => btn.closest(".partecipante-box")?.remove();

    window.gestisciPresenza = () => {
      const presente = $("presenza")?.value === "Sì";
      $("sezione-partecipanti")?.classList.toggle("hidden", !presente);
      document.querySelectorAll(".p-nome").forEach((i) => (i.required = presente));
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!window.RsvpAPI) {
        return setStatus("error", "Modulo di salvataggio non caricato.");
      }

      const btn = $("btnInvia");
      const payload = window.RsvpAPI.raccogliPayloadRsvp(form);

      btn.disabled = true;
      try {
        await window.RsvpAPI.inviaRsvp(CONFIG.SCRIPT_URL, payload);
        setStatus("success", "Grazie! La tua conferma è stata registrata.");
        form.reset();
        $("lista-partecipanti").innerHTML = "";
        count = 0;
        window.aggiungiPartecipante();
        window.gestisciPresenza();
      } catch (err) {
        setStatus("error", err?.message || "Errore durante l'invio. Riprova tra qualche istante.");
      } finally {
        btn.disabled = false;
      }
    });

    window.aggiungiPartecipante();
    window.gestisciPresenza();
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const img = document.querySelector(".hero-flowers");
        if (img) img.style.setProperty("--parallax-y", `${Math.min(48, Math.max(-24, window.scrollY * 0.08))}px`);
        ticking = false;
      });
    },
    { passive: true }
  );
})();
