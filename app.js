// 1. Popola i contenuti editoriali da config.js
const setText = (id, value) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value || "";
};

setText("nav-brand", CONFIG.nomi);
setText("footer-brand", CONFIG.nomi);
setText("sposi-nomi", CONFIG.nomi);
setText("sposi-data", CONFIG.data);
setText("sposi-intro", CONFIG.intro);
setText("regalo-messaggio", CONFIG.regaloMsg);
setText("regalo-iban", CONFIG.iban);
setText("regalo-intestatario", CONFIG.intestatario);

function popolaDettaglioEvento(prefisso, dati) {
  if (!dati) return;

  // Compatibilità nel caso in cui un campo sia ancora una stringa
  if (typeof dati === "string") {
    setText(`${prefisso}-luogo`, dati);
    return;
  }

  setText(`${prefisso}-orario`, dati.orario);
  setText(`${prefisso}-luogo`, dati.luogo);
  setText(`${prefisso}-indirizzo`, dati.indirizzo);

  const elMappa = document.getElementById(`${prefisso}-mappa`);
  if (elMappa) {
    if (dati.maps) {
      elMappa.href = dati.maps;
      elMappa.classList.remove("hidden");
    } else {
      elMappa.removeAttribute("href");
      elMappa.classList.add("hidden");
    }
  }
}

popolaDettaglioEvento("cerimonia", CONFIG.cerimonia);
popolaDettaglioEvento("ricevimento", CONFIG.ricevimento);

// 2. Parallasse fluida sulla fascia fotografica
const photoBand = document.querySelector(".photo-band");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let ticking = false;

if (photoBand && !prefersReducedMotion) {
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = photoBand.getBoundingClientRect();
        const offset = Math.max(-60, Math.min(60, rect.top * -0.18));
        document.documentElement.style.setProperty("--parallax-y", `${offset}px`);
        ticking = false;
      });
    },
    { passive: true }
  );
}

// 3. Cambio tema allo scroll (solo quando la vista racconto è attiva)
const sections = document.querySelectorAll("[data-section-theme]");
const observer = new IntersectionObserver(
  (entries) => {
    const rsvpHidden = document.getElementById("view-rsvp")?.classList.contains("hidden");
    if (!rsvpHidden) return;

    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const theme = entry.target.getAttribute("data-section-theme");
        if (theme) document.body.setAttribute("data-theme", theme);
      }
    });
  },
  { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 }
);
sections.forEach((sec) => observer.observe(sec));

// 4. Vista RSVP dedicata e partecipanti dinamici
let contatore = 0;

function apriRSVP() {
  document.getElementById("view-story")?.classList.add("hidden");
  document.getElementById("view-rsvp")?.classList.remove("hidden");
  document.body.setAttribute("data-theme", "presentazione");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (contatore === 0) aggiungiPartecipante();
}

function chiudiRSVP() {
  document.getElementById("view-rsvp")?.classList.add("hidden");
  document.getElementById("view-story")?.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function gestisciPresenza() {
  const val = document.getElementById("presenza")?.value;
  document.getElementById("sezione-partecipanti")?.classList.toggle("hidden", val === "No");
}

function aggiungiPartecipante() {
  contatore++;
  const container = document.getElementById("lista-partecipanti");
  if (!container) return;

  const div = document.createElement("div");
  div.className = "partecipante-box";
  div.id = "part-" + contatore;
  div.innerHTML = `
    ${contatore > 1 ? `<button type="button" class="btn-remove" onclick="rimuoviPartecipante(${contatore})">Rimuovi</button>` : ""}
    <div class="field">
      <label>Nome e Cognome</label>
      <input type="text" class="p-nome" required placeholder="Nome e Cognome">
    </div>
    <div class="field">
      <label>Scelta Menu</label>
      <select class="p-menu">
        <option value="Classico">Classico</option>
        <option value="Vegetariano">Vegetariano</option>
        <option value="Vegano">Vegano</option>
        <option value="Bambino">Menu Bambino</option>
      </select>
    </div>
    <div class="field" style="margin-bottom:0;">
      <label>Intolleranze / Allergie</label>
      <input type="text" class="p-intolleranze" placeholder="Nessuna (o specifica: celiachia, lattosio...)">
    </div>
  `;
  container.appendChild(div);
}

function rimuoviPartecipante(id) {
  document.getElementById("part-" + id)?.remove();
}

// 5. Invio a Google Sheets via Apps Script (logica invariata)
document.getElementById("rsvpForm")?.addEventListener("submit", function (e) {
  e.preventDefault();
  const btn = document.getElementById("btnInvia");
  const status = document.getElementById("status");
  if (!btn || !status) return;

  btn.disabled = true;
  btn.textContent = "Invio in corso...";
  status.classList.add("hidden");

  const presenza = document.getElementById("presenza").value;
  const partecipanti = [];

  if (presenza === "Sì") {
    document.querySelectorAll(".partecipante-box").forEach((box) => {
      partecipanti.push({
        nome_cognome: box.querySelector(".p-nome").value,
        tipo_menu: box.querySelector(".p-menu").value,
        intolleranze: box.querySelector(".p-intolleranze").value || "Nessuna"
      });
    });
  }

  const payload = {
    gruppo: document.getElementById("gruppo").value,
    presenza,
    partecipanti,
    note: document.getElementById("note").value
  };

  fetch(CONFIG.SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload)
  })
    .then(() => {
      status.textContent = "Grazie! La tua risposta è stata registrata correttamente.";
      status.className = "success";
      document.getElementById("rsvpForm").reset();
      document.getElementById("lista-partecipanti").innerHTML = "";
      contatore = 0;
      aggiungiPartecipante();
      gestisciPresenza();
    })
    .catch(() => {
      status.textContent = "Si è verificato un errore durante l'invio. Riprova.";
      status.className = "error";
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = "Invia Conferma";
    });
});
