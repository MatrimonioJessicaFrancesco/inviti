const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbz4AXk7MMZYi8SVFBm1E91mqYM_q0LWOSHAZX31iyJ7zfbAjuDvST5534qI_AY9YURB/exec",

  sposi: {
    nomi: "Jessica & Francesco",
    data: "Sabato 12 Settembre 2026",
    sottotitolo: "Ci sposiamo!",
    intro: "Siamo felici di condividere con voi il giorno in cui diremo sì.",
    chiusura: "La vostra presenza è il regalo più bello, ma se desiderate contribuire al nostro futuro insieme...",
    immagineHero: "assets/hero-fiori.png",
    mostraImmagineHero: false
  },

  cerimonia: {
    orario: "16:00",
    luogo: "Chiesa di San Lorenzo",
    indirizzo: "Piazza San Lorenzo, 1 — 00100 Roma",
    maps: "https://maps.app.goo.gl/ix8HWnjpTLCkB2fRA"
  },

  ricevimento: {
    orario: "18:30",
    luogo: "Villa delle Rose",
    indirizzo: "Via dei Giardini, 24 — 00100 Roma",
    maps: "https://maps.app.goo.gl/ix8HWnjpTLCkB2fRA"
  },

  timeline: [
    {
      orario: "16:00",
      titolo: "Cerimonia",
      descrizione: "Arrivo degli invitati e inizio della celebrazione."
    },
    {
      orario: "18:30",
      titolo: "Aperitivo",
      descrizione: "Brindisi di benvenuto e foto insieme nel giardino."
    },
    {
      orario: "20:30",
      titolo: "Cena e Festa",
      descrizione: "Cena, taglio della torta e musica fino a tarda notte."
    }
  ],

  alloggi: {
    intro: "Per chi viene da fuori, ecco alcune strutture comode per raggiungere il ricevimento.",
    strutture: [
      {
        nome: "Hotel Giardino",
        indirizzo: "Via Roma, 12 — a 5 min dal ricevimento",
        note: "Convenzione sposi su richiesta al telefono.",
        link: "https://example.com/hotel-giardino",
        testoLink: "Visita il sito →"
      },
      {
        nome: "B&B Corte d'Oliva",
        indirizzo: "Vicolo del Sole, 8 — a 10 min dal ricevimento",
        note: "Parcheggio interno incluso e colazione artigianale.",
        link: "https://example.com/corte-oliva",
        testoLink: "Visita il sito →"
      }
    ]
  },

  regalo: {
    titolo: "Lista di nozze",
    messaggio: "Se vorrete aiutarci a costruire il nostro viaggio e la nostra casa, trovate qui i riferimenti per il bonifico.",
    intestatario: "Jessica Rossi e Francesco Bianchi",
    iban: "IT00X0000000000000000000000"
  },

  rsvp: {
    titolo: "Conferma Presenza",
    descrizioneHome: "Compila il modulo sulla pagina dedicata per confermare la tua partecipazione e indicare eventuali allergie.",
    testoBottoneHome: "Vai alla pagina RSVP →",
    menuOpzioni: ["Carne", "Pesce", "Vegetariano", "Vegano", "Bambino"]
  }
};
