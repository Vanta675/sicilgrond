/* =====================================================================
   SITO SICIL GROND - tutti i testi e i dati in un solo file.
   Per cambiare una sezione basta modificare il suo blocco qui sotto.
   [DA CONFERMARE] = testo scritto da noi, da far controllare al cliente.
   ===================================================================== */
window.SITO = {
  azienda: {
    nome: "SICIL GROND",
    titolare: "Sebastiano Germanà",
    partitaIva: "",       // [DA CHIEDERE] Partita IVA (Romolo la manda dopo)
    sottotitolo: "di Germanà Sebastiano",
    telefono: "347 7289947",
    telefonoLink: "+393477289947",
    whatsapp: "393477289947",   // numero per WhatsApp (senza + e senza spazi)
    messaggioWhatsapp: "Buongiorno, vorrei un preventivo per il mio tetto / le grondaie.",
    email: "",            // [DA CHIEDERE] email del cliente
    zona: "Sicilia",      // [DA CONFERMARE] zona di lavoro (es. provincia di Catania)
    social: {
      facebook: "",       // [DA CHIEDERE] link completo della pagina Facebook
      instagram: "",      // [DA CHIEDERE] link completo del profilo Instagram
      tiktok: ""          // [DA CHIEDERE] link completo del profilo TikTok
    }
  },

  menu: [
    { testo: "Servizi", link: "#s3" },
    { testo: "Metodo", link: "#s4" },
    { testo: "Lavori", link: "#s5" },
    { testo: "Contatti", link: "#s6" }
  ],

  /* ---------- SEZIONE 1 - Apertura: la casa 3D che si smonta e si ricostruisce ---------- */
  s1: {
    // ogni fase compare mentre si scorre; "da" e "a" sono la posizione nello scroll (0 = inizio, 1 = fine)
    fasi: [
      { da: 0.00, a: 0.14, etichetta: "Sopralluogo",  riga1: "Tetto nuovo.", riga2: "Stessa casa.",
        sotto: "Grondaie, coperture e linea vita: dal sopralluogo all'ultima tegola.", chip: "" },
      { da: 0.14, a: 0.40, etichetta: "Smontaggio",   riga1: "Via il vecchio,", riga2: "pezzo per pezzo.",
        sotto: "", chip: "Grondaie arrugginite e tegole rotte" },
      { da: 0.40, a: 0.66, etichetta: "Copertura",    riga1: "Si riparte", riga2: "dalla base.",
        sotto: "", chip: "Guaina, listelli e tegole nuove" },
      { da: 0.66, a: 0.86, etichetta: "Lattoneria",   riga1: "Rame, preverniciato", riga2: "e linea vita.",
        sotto: "", chip: "Grondaie e pluviali su misura" },
      { da: 0.86, a: 1.01, etichetta: "Consegna",     riga1: "Fatto bene.", riga2: "Fatto per durare.",
        sotto: "", chip: "" }
    ],
    scorri: "Scorri per rifare il tetto",
    play: "Guarda il lavoro",          // tasto play (solo telefono)
    durataPlay: 14,                    // secondi dell'animazione automatica
    prima: "Prima",
    dopo: "Dopo",
    chiama: "Chiama",
    fotoFinale: "assets/foto/tetto-coppi.jpg",
    didascaliaFinale: "Lavori veri, fatti con le nostre mani"
  },

  /* ---------- SEZIONE 2 - Frase di passaggio ---------- */
  s2: {
    riga1: "Quando piove,",
    riga2: "si vede chi ha lavorato bene.",
    servizi: ["Grondaie in rame", "Preverniciato", "Impianti linea vita", "Copertura tetti"]
  },

  /* ---------- SEZIONE 3 - Servizi (elenco che si apre, foto a destra) ---------- */
  s3: {
    titolo1: "I nostri",
    titolo2: "servizi.",
    voci: [
      { icona: "rame", nome: "Grondaie in rame",
        testo: "Canali e pluviali in rame, piegati e saldati su misura: belli il primo giorno e ancora di più col tempo.", // [DA CONFERMARE]
        foto: "assets/foto/grondaie-alto.jpg", didascalia: "Canali di gronda" },
      { icona: "preverniciato", nome: "Grondaie in preverniciato",
        testo: "Lattoneria in preverniciato nei colori della casa: grondaie, scossaline e converse senza punti deboli.", // [DA CONFERMARE]
        foto: "assets/foto/tetto-scossalina.jpg", didascalia: "Scossaline in preverniciato" },
      { icona: "lineavita", nome: "Impianti linea vita",
        testo: "Ancoraggi e funi sul tetto per lavorare in quota in sicurezza, come chiede la legge.", // [DA CONFERMARE]
        foto: "", didascalia: "Linea vita sul colmo" },
      { icona: "tetto", nome: "Copertura tetti",
        testo: "Dalla guaina all'ultima tegola: impermeabilizzazione, listelli, posa e finiture.", // [DA CONFERMARE]
        foto: "assets/foto/tegole-posa.jpg", didascalia: "Posa delle tegole" }
    ],
    invito: "Chiedi un preventivo"
  },

  /* ---------- SEZIONE 4 - Metodo (sfondo liquido blu con riflessi rame) ---------- */
  s4: {
    titolo1: "Come",
    titolo2: "lavoriamo.",
    passi: [ // [DA CONFERMARE]
      { nome: "Sopralluogo", testo: "Saliamo sul tetto, guardiamo tutto e ti diciamo cosa serve davvero." },
      { nome: "Preventivo chiaro", testo: "Materiali, tempi e costi scritti, senza sorprese." },
      { nome: "Lavoro in sicurezza", testo: "Ponteggi e linea vita, cantiere ordinato dall'inizio alla fine." },
      { nome: "Consegna pulita", testo: "Controllo finale con te, e il cantiere torna pulito." }
    ]
  },

  /* ---------- SEZIONE 5 - Lavori (galleria) ---------- */
  s5: {
    titolo1: "Lavori",
    titolo2: "fatti a regola d'arte.",
    foto: [ // didascalie [DA CONFERMARE]
      { src: "assets/foto/tetto-coppi.jpg", testo: "Tetto in coppi" },
      { src: "assets/foto/tetto-guaina.jpg", testo: "Guaina e listelli" },
      { src: "assets/foto/tegole-bancali.jpg", testo: "Materiale in quota" },
      { src: "assets/foto/grondaie-alto.jpg", testo: "Grondaie e canali" },
      { src: "assets/foto/tetto-scossalina.jpg", testo: "Scossaline in preverniciato" },
      { src: "assets/foto/casa-cornicione.jpg", testo: "Cornicione rifinito" },
      { src: "assets/foto/soppalco-legno.jpg", testo: "Struttura in legno" },
      { src: "assets/foto/tegole-posa.jpg", testo: "Posa delle tegole" }
    ]
  },

  /* ---------- SEZIONE 6 - Contatti ---------- */
  s6: {
    titolo1: "Il tuo tetto",
    titolo2: "in buone mani.",
    testo: "Chiamaci per un sopralluogo: ti rispondiamo noi, senza call center.", // [DA CONFERMARE]
    furgone: "assets/foto/furgone-fianco.jpg",
    didascaliaFurgone: "Ci riconosci dal furgone"
  },

  /* ---------- Finestra "Chiedi un preventivo" ---------- */
  preventivo: {
    titolo1: "Chiedi un",
    titolo2: "preventivo.",
    testo: "Chiamaci o scrivici su WhatsApp: ti rispondiamo noi e fissiamo un sopralluogo.",
    chiama: "Chiama",
    whatsapp: "Scrivi su WhatsApp",
    nota: "Scrivendoci su WhatsApp i tuoi dati vengono trattati come spiegato nella Privacy."
  },

  /* ---------- Avviso privacy (piccolo, in basso) ---------- */
  avviso: {
    testo: "Questo sito non usa cookie di profilazione né statistiche: solo ciò che serve a farlo funzionare.",
    link: "Leggi la privacy",
    ok: "Ho capito"
  },

  footer: {
    cookie: "Cookie",
    privacy: "Privacy",
    termini: "Termini",
    firma: "Created by"
  }
};
