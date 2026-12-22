# Collegare BOTO al tuo Google (Calendario e YouTube)

> L'ingresso con Google e i dati su ogni dispositivo sono spiegati in [ACCESSO.md](ACCESSO.md): qui restano i dettagli del calendario.

Si inserisce **un solo ID client, una volta per dispositivo**, nella scheda «Collega il tuo Google» che BOTO mostra all'ingresso. L'ID non è una password: chi apre il link di BOTO senza il tuo account Google trova l'app vuota.

Google Calendar è l'unico archivio di turni e appuntamenti: BOTO li legge, li crea e conta le ore, **gli avvisi li manda l'app Google Calendar** del telefono, anche con TARS chiusa.

Senza collegamento Agenda e Turni funzionano lo stesso, ma solo su questo dispositivo e senza avvisi. Quando colleghi l'account, gli eventi già inseriti vengono copiati su Google.

## Una volta sola: l'ID client (gratis, ~10 minuti)

### Se non hai ancora un ID client

1. Vai su <https://console.cloud.google.com/> **con lo stesso account Google del tuo calendario** e crea un progetto (es. «TARS»).
2. **API e servizi → Libreria** → **Google Calendar API** → **Abilita**. Per avere anche le tue playlist nella Musica, abilita pure **YouTube Data API v3**.
3. **Google Auth Platform → Pubblico**: scegli **Personale** (uso personale). Solo l'account che ha creato il progetto può accedere, senza avviso «app non verificata» e senza autorizzazione che scade ogni 7 giorni. La scelta non si può cambiare dopo.
4. **Client → Crea client OAuth**:
   - tipo **Applicazione web**;
   - **Origini JavaScript autorizzate**: l'indirizzo da cui apri l'app, senza `/` finale, es. `https://grillozzo97.github.io`;
   - se in futuro l'app cambia indirizzo (es. `https://….pages.dev`), aggiungi qui anche quello nuovo;
   - nessun URI di reindirizzamento.
5. Copia l'**ID client** (finisce con `.apps.googleusercontent.com`).

### Se l'hai già creato per la Musica

Puoi riusarlo: nello stesso progetto abilita la **Google Calendar API** (punto 2). TARS lo trova già compilato.
Se il progetto è «Esterno» in modalità **Test**, Google fa scadere l'autorizzazione ogni 7 giorni. Per evitarlo pubblica l'app (**Pubblico → Pubblica app**; vedrai l'avviso «app non verificata») oppure crea un progetto nuovo di tipo **Personale**.

## Nell'app

1. Nella scheda all'ingresso (o in Impostazioni → **Account e dati**) incolla l'ID client → **Collega** → scegli l'account e lascia spuntati i permessi del calendario. Quello di YouTube è facoltativo.
2. BOTO usa il calendario «Turni», se esiste già; altrimenti lo crea. Gli appuntamenti vanno nel calendario principale. Entrambi si possono cambiare in **Dati**.
3. **Sul telefono**: app Google Calendar → menu ☰ → controlla che «Turni» sia spuntato, e in **Impostazioni → Turni** che la **sincronizzazione** sia attiva. Senza questo passaggio gli avvisi dei turni non arrivano.

## Uso

Tutto sta nella scheda **Calendario** del carosello.

- **Settimana**: riassunto breve e impegni giorno per giorno. Tocca un evento per modificarlo, **+** per aggiungerne uno.
- **Mese**: griglia, elenco completo e mesi successivi con ▶.
- **Turni**: scegli il tipo (Mattina, Notte, Guardia…) e tocca i giorni. Ritoccando un giorno il turno si toglie. Qui trovi il conteggio delle ore.
- **Colori**: turni blu, sostituzioni arancione, cene e uscite verde, compleanni giallo, il resto viola. Gli eventi creati da BOTO hanno lo stesso colore anche in Google Calendar (gli «altri» tengono quello del calendario).
- **Cambiare categoria o colore**: tocca il pallino colorato accanto all'evento, poi scegli il tipo o una tinta. «A» torna al colore del tipo. Per un evento ricorrente vale per tutta la serie. Gli eventi dei calendari in sola lettura non si possono cambiare.
- **Sostituzioni**: stanno nel calendario «Turni» e hanno gli stessi avvisi, ma le ore sono contate a parte.
- **Chat con BOTO**, scritta o a voce: «aggiungimi una cena con Marco venerdì alle 20», «domani guardia 8-20», «guardia il 3, 7 e 12 gennaio», «segna compleanno di Anna il 14 febbraio», «riassunto della settimana», «quante ore questo mese».
- **Screenshot dei turni**: 📷 nella chat → scegli l'immagine → Invia. BOTO mostra i turni letti; puoi correggerli lì o scrivendogli. Vanno in calendario solo quando tocchi **Salva**. Serve Gemini o Claude attivo.

## Cose da sapere

- L'accesso di Google dura **un'ora**: poi serve un tocco su **Sincronizza** (la finestra di Google di solito si chiude da sola). Intanto vedi l'ultima copia scaricata e le modifiche restano in coda, con il bordo tratteggiato.
- Gli avvisi valgono per gli eventi creati da TARS dopo averli impostati.
- Eliminare o spostare un evento ricorrente da TARS tocca solo quella data. Fanno eccezione i compleanni creati da BOTO, che cambiano per tutti gli anni.
- I permessi richiesti: leggere e modificare gli eventi, vedere l'elenco dei calendari, creare il calendario «Turni» e, facoltativo, leggere le playlist di YouTube.
- Con l'IA attiva, i titoli degli eventi che chiedi a BOTO vengono inviati a Gemini o a Claude. Con Gemini gratuito Google può usarli per migliorare i suoi prodotti: **niente nomi di pazienti nei titoli**. Vale anche per le immagini: se il foglio turni contiene i nomi dei colleghi, ritaglia solo la tua riga.
