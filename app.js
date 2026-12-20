document.getElementById("nav-brand").textContent = CONFIG.nomi;
document.getElementById("footer-brand").textContent = CONFIG.nomi;
document.getElementById("sposi-nomi").textContent = CONFIG.nomi;
document.getElementById("sposi-data").textContent = CONFIG.data;
document.getElementById("sposi-intro").textContent = CONFIG.intro;
document.getElementById("cerimonia-info").textContent = CONFIG.cerimonia;
document.getElementById("cerimonia-mappa").href = CONFIG.cerimoniaMaps;
document.getElementById("ricevimento-info").textContent = CONFIG.ricevimento;
document.getElementById("ricevimento-mappa").href = CONFIG.ricevimentoMaps;
document.getElementById("regalo-messaggio").textContent = CONFIG.regaloMsg;
document.getElementById("regalo-iban").textContent = CONFIG.iban;
document.getElementById("regalo-intestatario").textContent = CONFIG.intestatario;

// Parallasse fluida sulla fascia fotografica
const photoBand = document.querySelector(".photo-band");
let ticking = false;
window.addEventListener("scroll", () => {
  if (!photoBand || ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const rect = photoBand.getBoundingClientRect();
    const offset = Math.max(-60, Math.min(60, rect.top * -0.18));
    document.documentElement.style.setProperty("--parallax-y", `${offset}px`);
    ticking = false;
  });
}, { passive: true });

// Observer tema
const sections = document.querySelectorAll("[data-section-theme]");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting && document.getElementById("view-rsvp").classList.contains("hidden")) {
      document.body.setAttribute("data-theme", entry.target.getAttribute("data-section-theme"));
    }
  });
}, { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 });
sections.forEach((s) => observer.observe(s));

// Vista RSVP
let contatore = 0;

function apriRSVP() {
  document.getElementById("view-story").classList.add("hidden");
  document.getElementById("view-rsvp").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (contatore === 0) aggiungiPartecipante();
}

function chiudiRSVP() {
  document.getElementById("view-rsvp").classList.add("hidden");
  document.getElementById("view-story").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function gestisciPresenza() {
  const val = document.getElementById("presenza").value;
  document.getElementById("sezione-partecipanti").classList.toggle("hidden", val === "No");
}

function aggiungiPartecipante() {
  contatore++;
  const container = document.getElementById("lista-partecipanti");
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

document.getElementById("rsvpForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const btn = document.getElementById("btnInvia");
  const status = document.getElementById("status");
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
