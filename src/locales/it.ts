import type { LocalePack } from './types'

const it: LocalePack = {
  name: 'Italiano',
  tag: 'it',
  speech: ['it-IT', 'it'],
  bible: 'Riveduta 1927',
  ui: {
    app: 'Santo Rosario',
    tagline: 'Un grano, una preghiera alla volta.',
    nav: { today: 'Oggi', intentions: 'Intenzioni', journal: 'Diario', rosary: 'Rosario', settings: 'Impostazioni' },
    sets: { joyful: 'Misteri della gioia', luminous: 'Misteri della luce', sorrowful: 'Misteri del dolore', glorious: 'Misteri della gloria' },
    days: { joyful: 'Lunedì e sabato', luminous: 'Giovedì', sorrowful: 'Martedì e venerdì', glorious: 'Mercoledì e domenica' },
    home: { todays: 'Misteri di oggi', start: 'Inizia il Rosario', resume: 'Continua il tuo Rosario', resumeAt: '{{where}}, {{percent}}% recitato', verse: 'Versetto del giorno' },
    prepare: { title: 'Preparati a pregare', mysteries: 'Misteri', recommended: 'Consigliati oggi', mode: 'Modo di pregare', decade: 'Quale decina?', intention: 'Offro questo Rosario per', none: 'Nessuna intenzione particolare', begin: 'Inizia', replaces: 'Sostituisce il Rosario che hai in corso.' },
    modes: { traditional: 'Tradizionale', guided: 'Guidato', silent: 'Silenzioso', single: 'Una decina', meditation: 'Meditazione' },
    modeInfo: { traditional: 'Passa di grano in grano secondo il tuo ritmo.', guided: 'Le preghiere sono lette ad alta voce e i grani avanzano da soli.', silent: 'Solo il rosario e le parole. Nessun suono.', single: 'Recita una decina quando il tempo è poco.', meditation: 'Un silenzio più lungo per contemplare ogni mistero.' },
    pray: {
      opening: 'Preghiere iniziali', closing: 'Preghiere finali', decade: 'Decina {{n}} di 5', mystery: 'Mistero {{n}}', progress: '{{n}}% recitato', next: 'Preghiera successiva', prev: 'Preghiera precedente', pause: 'Pausa', resume: 'Riprendi', restart: 'Ricomincia', exit: 'Esci', paused: 'In pausa', pausedInfo: 'Il tuo posto è conservato. Torna quando vuoi.', hideText: 'Nascondi il testo', showText: 'Mostra il testo', expand: 'Ingrandisci la preghiera', collapse: 'Riduci la preghiera', fullscreen: 'Schermo intero', listen: 'Ascolta', stop: 'Interrompi l’ascolto', auto: 'Avanza automaticamente', intention: 'Questo Rosario è offerto per', continue: 'Continua', fruit: 'Frutto del mistero', meditation: 'Meditazione', reflect: 'Rimani in silenzio', faith: 'Per la crescita nella fede', hope: 'Per la crescita nella speranza', charity: 'Per la crescita nella carità', jump: 'Andare a questo grano?', move: 'Vai', stay: 'Resta qui', hint: 'Premi freccia su o spazio, scorri verso l’alto o tocca il grano successivo.', hintTouch: 'Scorri verso l’alto o tocca il grano successivo.', map: 'Vista del rosario', larger: 'Testo più grande', smaller: 'Testo più piccolo',
    },
    intentions: { title: 'Intenzioni di preghiera', info: 'Conservate in privato su questo dispositivo.', placeholder: 'Per chi o per cosa vuoi pregare?', add: 'Aggiungi intenzione', edit: 'Modifica', save: 'Salva', cancel: 'Annulla', confirmDelete: 'Eliminare questa intenzione?', remove: 'Elimina', empty: 'Scrivi un’intenzione da portare nel tuo prossimo Rosario.', prayed: 'Rosari offerti: {{n}}' },
    journal: { title: 'Diario di preghiera', completed: 'Rosari completati', streak: 'Giorni di seguito', calendar: 'Calendario di preghiera', history: 'Cronologia', empty: 'I tuoi Rosari completati appariranno qui.', clear: 'Cancella cronologia', confirmClear: 'Cancellare tutta la cronologia?', confirmDelete: 'Eliminare questo Rosario dal diario?', off: 'Il diario di preghiera è disattivato.', minutes: '{{n}} min', prevMonth: 'Mese precedente', nextMonth: 'Mese successivo', prayedOn: 'Pregato', add: 'Aggiungi un Rosario', editEntry: 'Modifica questo Rosario', date: 'Data', what: 'Che cosa è stato pregato', full: 'Rosario completo', minutesField: 'Minuti (facoltativo)', note: 'Note (facoltativo)' },
    google: {
      title: 'Salva il diario con Google', info: 'Il diario e le intenzioni sono salvati nel tuo Google Drive, così li ritrovi sugli altri dispositivi.', signIn: 'Accedi con Google', saved: 'Salvato nel tuo Google Drive', waiting: 'Alcune modifiche non sono ancora in Google Drive.', sync: 'Salva ora', busy: 'Salvataggio', failed: 'Google Drive non è raggiungibile. Il diario è ancora su questo dispositivo.', signOut: 'Esci', keep: 'Esci e conserva il diario su questo dispositivo', removeLocal: 'Esci e rimuovilo da questo dispositivo', deleteCloud: 'Elimina da Google Drive', confirmCloud: 'Eliminare la copia in Google Drive? Il diario su questo dispositivo resta.',
    },
    settings: { language: 'Lingua', second: 'Seconda lingua accanto alla preghiera', noSecond: 'Nessuna', design: 'Stile del rosario', favorite: 'Aggiungi ai preferiti', unfavorite: 'Togli dai preferiti', place: 'Luogo di preghiera', theme: 'Aspetto', dark: 'Scuro', light: 'Chiaro', system: 'Dispositivo', textSize: 'Dimensione del testo', sound: 'Suono', narration: 'Lettura', music: 'Musica di sottofondo', effects: 'Campane e grani', volume: 'Volume', speed: 'Velocità di lettura', noVoice: 'Questo dispositivo non ha una voce per questa lingua. La modalità guidata farà una pausa a ogni preghiera.', quality: 'Qualità grafica', auto: 'Automatica', high: 'Alta', medium: 'Media', low: 'Bassa', motion: 'Riduci le animazioni', tracking: 'Tieni un diario di preghiera', reflect: 'Silenzio per ogni mistero', seconds: '{{n}} secondi', install: 'Installa l’applicazione', close: 'Chiudi', scripture: 'Scrittura', credits: 'Fonti e crediti', privacy: 'Informativa sulla privacy', general: 'Preghiera' },
    materials: { wood: 'Legno d’ulivo', rosewood: 'Palissandro', onyx: 'Onice nero', pearl: 'Bianco perla', crystal: 'Cristallo', silver: 'Argento e oro' },
    places: { church: 'Chiesa a lume di candela', chapel: 'Cappella silenziosa', table: 'Tavolo di preghiera', cross: 'Croce illuminata', sunrise: 'Alba', minimal: 'Essenziale' },
    complete: { peace: 'La pace di Cristo sia con te.', saved: 'Il tuo Rosario è stato salvato nel diario.', home: 'Torna all’inizio', again: 'Recita un altro Rosario' },
  },
  prayers: {
    sign: { title: 'Segno della Croce', text: 'Nel nome del Padre e del Figlio e dello Spirito Santo. Amen.' },
    creed: { title: 'Simbolo degli Apostoli', text: 'Io credo in Dio, Padre onnipotente, Creatore del cielo e della terra;\ne in Gesù Cristo, suo unico Figlio, nostro Signore, il quale fu concepito di Spirito Santo, nacque da Maria Vergine, patì sotto Ponzio Pilato, fu crocifisso, morì e fu sepolto; discese agli inferi; il terzo giorno risuscitò da morte; salì al cielo, siede alla destra di Dio Padre onnipotente; di là verrà a giudicare i vivi e i morti.\nCredo nello Spirito Santo, la santa Chiesa cattolica, la comunione dei santi, la remissione dei peccati, la risurrezione della carne, la vita eterna. Amen.' },
    ourFather: { title: 'Padre nostro', text: 'Padre nostro che sei nei cieli, sia santificato il tuo nome, venga il tuo regno, sia fatta la tua volontà, come in cielo così in terra.\nDacci oggi il nostro pane quotidiano, e rimetti a noi i nostri debiti come anche noi li rimettiamo ai nostri debitori, e non abbandonarci alla tentazione, ma liberaci dal male. Amen.' },
    hailMary: { title: 'Ave Maria', text: 'Ave, o Maria, piena di grazia, il Signore è con te. Tu sei benedetta fra le donne e benedetto è il frutto del tuo seno, Gesù.\nSanta Maria, Madre di Dio, prega per noi peccatori, adesso e nell’ora della nostra morte. Amen.' },
    gloryBe: { title: 'Gloria al Padre', text: 'Gloria al Padre e al Figlio e allo Spirito Santo.\nCome era nel principio, e ora e sempre, nei secoli dei secoli. Amen.' },
    fatima: { title: 'Preghiera di Fatima', text: 'O Gesù mio, perdona le nostre colpe, preservaci dal fuoco dell’inferno, porta in cielo tutte le anime, specialmente le più bisognose della tua misericordia. Amen.' },
    salve: { title: 'Salve Regina', text: 'Salve, Regina, Madre di misericordia, vita, dolcezza e speranza nostra, salve. A te ricorriamo, esuli figli di Eva; a te sospiriamo, gementi e piangenti in questa valle di lacrime.\nOrsù dunque, avvocata nostra, rivolgi a noi gli occhi tuoi misericordiosi. E mostraci, dopo questo esilio, Gesù, il frutto benedetto del tuo seno. O clemente, o pia, o dolce Vergine Maria.' },
    concluding: { title: 'Orazione finale', text: '℣. Prega per noi, santa Madre di Dio,\n℟. affinché siamo resi degni delle promesse di Cristo.\nPreghiamo. O Dio, il tuo unico Figlio ci ha acquistato con la sua vita, morte e risurrezione i beni della salvezza eterna: concedi a noi che, venerando questi misteri del santo Rosario della Vergine Maria, imitiamo ciò che contengono e otteniamo ciò che promettono. Per Cristo nostro Signore. Amen.' },
  },
  mysteries: {
    joyful: [
      ['L’Annunciazione dell’Angelo a Maria', 'Umiltà', 'Maria ascolta, si meraviglia e dice sì. Pensa dove Dio attende oggi il tuo sì.'],
      ['La Visita di Maria a Santa Elisabetta', 'Amore del prossimo', 'Maria va in fretta a servire Elisabetta, portando Gesù con sé. Pensa a chi ha bisogno della tua presenza.'],
      ['La Nascita di Gesù a Betlemme', 'Povertà di spirito', 'Il Signore di tutto è deposto in una mangiatoia. Inginocchiati con i pastori davanti alla sua piccolezza.'],
      ['La Presentazione di Gesù al Tempio', 'Obbedienza', 'Maria e Giuseppe offrono il Bambino al Padre. Metti nelle mani di Dio ciò che ti è più caro.'],
      ['Il Ritrovamento di Gesù nel Tempio', 'Gioia di trovare Gesù', 'Dopo tre giorni di ricerca lo trovano nella casa del Padre. Quando sembra lontano, non smettere di cercarlo.'],
    ],
    luminous: [
      ['Il Battesimo di Gesù al Giordano', 'Apertura allo Spirito Santo', 'Il cielo si apre sulle acque e il Padre dice il suo amore. Ricorda che nel battesimo anche tu sei stato chiamato amato.'],
      ['Le Nozze di Cana', 'A Gesù per mezzo di Maria', 'Maria vede ciò che manca e lo affida al Figlio. Portagli le tue anfore vuote e fa’ quello che ti dirà.'],
      ['L’Annuncio del Regno di Dio', 'Conversione del cuore', 'Gesù ci chiama a convertirci e a credere. Lascia che ti mostri che cosa abbandonare, e accogli la sua misericordia.'],
      ['La Trasfigurazione', 'Desiderio di santità', 'Sul monte il suo volto brilla come il sole. Rimani un momento in quella luce prima di ridiscendere.'],
      ['L’Istituzione dell’Eucaristia', 'Adorazione', 'Nella notte in cui fu tradito si è donato come pane. Ringrazialo perché resta così vicino a noi.'],
    ],
    sorrowful: [
      ['L’Agonia di Gesù nel Getsemani', 'Fiducia nella volontà di Dio', 'Solo nella notte, Gesù si abbandona al Padre. Veglia con lui e affidagli ciò che temi.'],
      ['La Flagellazione di Gesù', 'Purezza', 'Sopporta i colpi in silenzio. Pensa a chi soffre nel corpo e chiedi un cuore puro.'],
      ['L’Incoronazione di spine', 'Coraggio', 'Deridono il Re, ed egli non risponde. Chiedi la forza di restare fedele quando non sei compreso.'],
      ['Il Viaggio di Gesù al Calvario', 'Pazienza', 'Cade, si rialza e prosegue. Unisci il tuo peso al suo e guarda chi puoi aiutare a portare la croce.'],
      ['La Crocifissione e Morte di Gesù', 'Perseveranza', 'A braccia aperte perdona e rende lo spirito. Resta con Maria ai piedi della Croce, in silenzio.'],
    ],
    glorious: [
      ['La Risurrezione di Gesù', 'Fede', 'La pietra è rotolata via e il sepolcro è vuoto. Lascia che il Risorto entri in ciò che in te è chiuso.'],
      ['L’Ascensione di Gesù al Cielo', 'Speranza', 'È elevato in alto, eppure promette di essere sempre con noi. Alza il cuore alla casa che ci prepara.'],
      ['La Discesa dello Spirito Santo', 'Amore di Dio', 'Riuniti in preghiera con Maria, i discepoli ardono del suo fuoco. Chiedi allo Spirito il dono di cui hai più bisogno.'],
      ['L’Assunzione di Maria al Cielo', 'Grazia di una santa morte', 'Maria è assunta in cielo in corpo e anima. In lei vediamo ciò che Dio desidera per ciascuno di noi.'],
      ['L’Incoronazione di Maria', 'Fiducia nell’intercessione di Maria', 'L’umile serva è incoronata Regina del cielo. Affida alla sua cura materna tutti coloro che ami.'],
    ],
  },
}
export default it
