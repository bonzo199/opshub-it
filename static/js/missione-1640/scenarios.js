/**
 * Missione 16:40 — definizione scenari (dati strutturati).
 * Modifica qui eventi, scelte ed effetti senza toccare il motore.
 */

/** @typedef {{ id: string, label: string, description: string, effects: import('./scoring.js').ChoiceEffects, tool?: string }} Choice */
/** @typedef {{ id: string, title: string, narrative: string, choices: Choice[], closesAnomaly?: boolean }} GameEvent */

/** @type {GameEvent[]} */
export const MAIN_EVENTS = [
  {
    id: 'rapporto_mancante',
    title: 'Rapporto mancante',
    narrative:
      'Il rapporto giornaliero non è stato registrato. Senza di esso non puoi certificare cosa è stato eseguito oggi.',
    closesAnomaly: true,
    choices: [
      {
        id: 'call_capo',
        label: 'Chiama il caposquadra',
        description: 'Risposta diretta, ma interrompe chi è già in viaggio verso casa.',
        effects: { minutes: 4, reliability: 22, people: 1, adminRisk: -2, tools: ['phone'] },
        tool: 'phone',
      },
      {
        id: 'chat_search',
        label: 'Cerca nelle chat',
        description: 'Messaggi sparsi su tre gruppi. Informazioni parziali, ma veloci da recuperare.',
        effects: { minutes: 2, reliability: 14, people: 1, adminRisk: 4, tools: ['chat'] },
        tool: 'chat',
      },
      {
        id: 'shared_folder',
        label: 'Controlla la cartella condivisa',
        description: 'Ultima versione del file non è chiara. Nomi file generici.',
        effects: { minutes: 3, reliability: 10, people: 0, adminRisk: 6, tools: ['docs'] },
        tool: 'docs',
      },
      {
        id: 'proceed_partial',
        label: 'Prosegui con i dati disponibili',
        description: 'Risparmi tempo adesso. Pagherai incertezza dopo.',
        effects: { minutes: 0, reliability: -8, people: 0, adminRisk: 12, tools: [] },
      },
    ],
  },
  {
    id: 'materiale_non_riconciliato',
    title: 'Materiale non riconciliato',
    narrative:
      'La quantità utilizzata non coincide con quella prevista. Il magazzino segnala uno scostamento del 18%.',
    closesAnomaly: true,
    choices: [
      {
        id: 'call_magazzino',
        label: 'Chiama il magazzino',
        description: 'Due persone coinvolte per verificare movimenti e resi.',
        effects: { minutes: 5, reliability: 28, people: 2, adminRisk: -3, tools: ['phone'] },
        tool: 'phone',
      },
      {
        id: 'delivery_docs',
        label: 'Controlla i documenti di consegna',
        description: 'DDT e bolla parzialmente compilati. Serve interpretazione.',
        effects: { minutes: 3, reliability: 18, people: 0, adminRisk: 2, tools: ['docs'] },
        tool: 'docs',
      },
      {
        id: 'team_confirm',
        label: 'Chiedi conferma alla squadra',
        description: 'Risposte diverse tra operatore e caposquadra.',
        effects: { minutes: 4, reliability: 20, people: 1, adminRisk: 5, tools: ['chat'] },
        tool: 'chat',
      },
      {
        id: 'accept_planned',
        label: 'Accetta la quantità prevista',
        description: 'Chiudi velocemente. Rischio contabile elevato.',
        effects: { minutes: 1, reliability: 4, people: 0, adminRisk: 18, tools: ['excel'] },
        tool: 'excel',
      },
    ],
  },
  {
    id: 'foto_senza_riferimento',
    title: 'Foto senza riferimento',
    narrative:
      'Sono disponibili 23 fotografie, ma non è chiaro a quale attività appartengano. Servono per la documentazione di cantiere.',
    closesAnomaly: true,
    choices: [
      {
        id: 'verify_each',
        label: 'Apri e verifica le foto una per una',
        description: 'Metodico ma lento. Alta affidabilità.',
        effects: { minutes: 7, reliability: 32, people: 0, adminRisk: -4, tools: ['photos'] },
        tool: 'photos',
      },
      {
        id: 'ask_photographer',
        label: 'Chiedi all\'operatore che le ha scattate',
        description: 'Ricorda a memoria, ma non ha il telefono a portata.',
        effects: { minutes: 3, reliability: 24, people: 1, adminRisk: 3, tools: ['chat'] },
        tool: 'chat',
      },
      {
        id: 'metadata_search',
        label: 'Cerca data e posizione',
        description: 'Metadati incompleti su 9 scatti su 23.',
        effects: { minutes: 4, reliability: 18, people: 0, adminRisk: 5, tools: ['photos'] },
        tool: 'photos',
      },
      {
        id: 'exclude_photos',
        label: 'Escludile dalla documentazione',
        description: 'Risparmi tempo. Lacuna documentale certa.',
        effects: { minutes: 1, reliability: -5, people: 0, adminRisk: 14, tools: [] },
      },
    ],
  },
  {
    id: 'mezzo_non_registrato',
    title: 'Mezzo non registrato',
    narrative:
      'Un mezzo risulta presente nelle fotografie ma non nel rapporto. Potrebbe impattare costi e pianificazione.',
    closesAnomaly: true,
    choices: [
      {
        id: 'fleet_manager',
        label: 'Contatta il responsabile mezzi',
        description: 'Verifica utilizzo reale e chilometri.',
        effects: { minutes: 4, reliability: 26, people: 1, adminRisk: -2, tools: ['phone'] },
        tool: 'phone',
      },
      {
        id: 'check_planning',
        label: 'Verifica la pianificazione',
        description: 'Il gestionale mostra assegnazione diversa da quanto eseguito.',
        effects: { minutes: 3, reliability: 22, people: 0, adminRisk: 0, tools: ['gestionale'] },
        tool: 'gestionale',
      },
      {
        id: 'insert_unconfirmed',
        label: 'Inseriscilo senza conferma',
        description: 'Dato presente ma non verificato.',
        effects: { minutes: 1, reliability: 8, people: 0, adminRisk: 22, tools: ['excel'] },
        tool: 'excel',
      },
      {
        id: 'ignore_anomaly',
        label: 'Ignora l\'anomalia',
        description: 'Nessun tempo perso. Costo reale sconosciuto.',
        effects: { minutes: 0, reliability: -6, people: 0, adminRisk: 28, tools: [] },
      },
    ],
  },
  {
    id: 'contabilizzazione_incompleta',
    title: 'Contabilizzazione incompleta',
    narrative:
      'La direzione chiede il costo reale della commessa. Alcuni dati non sono ancora verificati.',
    closesAnomaly: true,
    choices: [
      {
        id: 'continue_search',
        label: 'Continua la ricerca',
        description: 'Incroci Excel, gestionale e amministrazione.',
        effects: { minutes: 6, reliability: 18, people: 0, adminRisk: -6, tools: ['excel', 'gestionale'] },
      },
      {
        id: 'send_estimate',
        label: 'Invia una stima',
        description: 'La direzione riceve un numero. Potrebbe non essere quello giusto.',
        effects: { minutes: 2, reliability: 6, people: 0, adminRisk: 32, tools: ['excel'] },
        tool: 'excel',
      },
      {
        id: 'involve_admin',
        label: 'Coinvolgi l\'amministrazione',
        description: 'Due persone in più, ma dato più solido.',
        effects: { minutes: 5, reliability: 24, people: 2, adminRisk: -4, tools: ['admin'] },
        tool: 'admin',
      },
      {
        id: 'no_data',
        label: 'Dichiara che il dato non è disponibile',
        description: 'Onesto, ma la commessa resta aperta.',
        effects: { minutes: 1, reliability: -4, people: 0, adminRisk: 20, tools: [] },
      },
    ],
  },
];

/** Eventi imprevisti — uno viene inserito dinamicamente a metà partita */
export const SURPRISE_EVENTS = [
  {
    id: 'urgent_call',
    title: 'Chiamata urgente',
    narrative: 'Il caposquadra ti richiama: un operatore segnala informazioni contraddittorie sul materiale utilizzato.',
    effects: { minutes: 2, reliability: -6, people: 1, adminRisk: 8 },
    notification: 'Chiamata in arrivo — Caposquadra Bianchi',
  },
  {
    id: 'expired_doc',
    title: 'Documento scaduto',
    narrative: 'Un permesso di lavoro risulta scaduto ieri. L\'amministrazione chiede chiarimenti immediati.',
    effects: { minutes: 1, reliability: -4, people: 0, adminRisk: 14 },
    notification: 'Amministrazione — permesso scaduto rilevato',
  },
  {
    id: 'contradictory_info',
    title: 'Informazione contraddittoria',
    narrative: 'Due fonti riportano orari di fine lavoro diversi. Serve una verifica incrociata.',
    effects: { minutes: 0, reliability: -10, people: 0, adminRisk: 10 },
    notification: 'Conflitto dati — orari fine lavoro',
  },
  {
    id: 'direction_request',
    title: 'Nuova richiesta della direzione',
    narrative: '"Serve anche il dettaglio ore per persona entro le 17:00." Non era nel brief iniziale.',
    effects: { minutes: 1, reliability: -3, people: 0, adminRisk: 6 },
    notification: 'Direzione — richiesta aggiuntiva',
  },
  {
    id: 'data_loss',
    title: 'Perdita temporanea di un dato',
    narrative: 'La cartella condivisa non risponde. L\'ultima versione locale potrebbe essere obsoleta.',
    effects: { minutes: 2, reliability: -8, people: 0, adminRisk: 7 },
    notification: 'Sistema — cartella condivisa non disponibile',
  },
];

export const TOOLS = [
  { id: 'phone', label: 'Telefono', icon: 'fa-phone' },
  { id: 'chat', label: 'Chat', icon: 'fa-comments' },
  { id: 'email', label: 'Email', icon: 'fa-envelope' },
  { id: 'excel', label: 'Excel', icon: 'fa-file-excel' },
  { id: 'docs', label: 'Documenti', icon: 'fa-folder-open' },
  { id: 'gestionale', label: 'Gestionale', icon: 'fa-table-cells' },
  { id: 'photos', label: 'Archivio foto', icon: 'fa-camera' },
  { id: 'staff', label: 'Personale', icon: 'fa-users' },
  { id: 'admin', label: 'Amministrazione', icon: 'fa-building-columns' },
];

export const PROFILES = {
  pompiere: {
    id: 'pompiere',
    title: 'IL POMPIERE',
    quote: 'Riesci a risolvere i problemi, ma ogni giornata dipende da chiamate, urgenze e interruzioni.',
  },
  archeologo: {
    id: 'archeologo',
    title: "L'ARCHEOLOGO",
    quote: 'Le informazioni esistono, ma devi ricostruirle cercando tracce tra strumenti e persone diverse.',
  },
  funambolo: {
    id: 'funambolo',
    title: 'IL FUNAMBOLO',
    quote: 'Mantieni il controllo grazie all\'esperienza, ma il processo dipende troppo dalle singole persone.',
  },
  centrale: {
    id: 'centrale',
    title: 'LA CENTRALE OPERATIVA',
    quote: 'Le informazioni sono disponibili, verificabili e collegate al processo.',
  },
};

/** Dati mostrati nella modalità OpsHub replay */
export const OPSHUB_RESOLVED = [
  { label: 'Attività eseguite', value: '7 attività certificate', icon: 'fa-list-check', status: 'ok' },
  { label: 'Personale coinvolto', value: '4 operatori · 1 caposquadra', icon: 'fa-users', status: 'ok' },
  { label: 'Mezzi utilizzati', value: 'Furgone AB123CD · Piattaforma', icon: 'fa-truck', status: 'ok' },
  { label: 'Materiali', value: '112 unità · scostamento 0%', icon: 'fa-boxes-stacked', status: 'ok' },
  { label: 'Fotografie', value: '23 foto collegate alle attività', icon: 'fa-camera', status: 'ok' },
  { label: 'Documenti', value: 'Rapporto · DDT · Permessi', icon: 'fa-folder-open', status: 'ok' },
  { label: 'Anomalie', value: '1 segnalata · in gestione', icon: 'fa-triangle-exclamation', status: 'warn' },
  { label: 'Contabilizzazione', value: '€ 4.280 · verificato al 98%', icon: 'fa-calculator', status: 'ok' },
];
