(function () {
  function raccogliPayloadRsvp(formRoot) {
    const gruppo = formRoot.querySelector("#gruppo")?.value.trim() || "";
    const presenza = formRoot.querySelector("#presenza")?.value || "No";
    const note = formRoot.querySelector("#note")?.value.trim() || "";

    const partecipanti =
      presenza === "Sì"
        ? [...formRoot.querySelectorAll(".partecipante-box")].map((box) => ({
            nome: box.querySelector(".p-nome")?.value.trim() || "",
            menu: box.querySelector(".p-menu")?.value || "",
            allergie: box.querySelector(".p-allergie")?.value.trim() || ""
          }))
        : [];

    return {
      timestamp: new Date().toISOString(),
      gruppo,
      presenza,
      numeroPartecipanti: partecipanti.length,
      partecipantiTesto: partecipanti
        .map((p) => `${p.nome} (${p.menu}${p.allergie ? `, ${p.allergie}` : ""})`)
        .join(" | "),
      partecipanti,
      note
    };
  }

  async function inviaRsvp(scriptUrl, payload) {
    if (!scriptUrl || scriptUrl.startsWith("INSERISCI_QUI")) {
      throw new Error("URL di Google Apps Script non configurato in config.js.");
    }

    await fetch(scriptUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    return { ok: true };
  }

  window.RsvpAPI = {
    raccogliPayloadRsvp,
    inviaRsvp
  };
})();
