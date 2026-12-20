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

const sections = document.querySelectorAll("[data-section-theme]");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const theme = entry.target.getAttribute("data-section-theme");
        document.body.setAttribute("data-theme", theme);
      }
    });
  },
  { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 }
);

sections.forEach((sec) => observer.observe(sec));
