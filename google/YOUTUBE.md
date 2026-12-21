# Collegare il tuo account YouTube alla sezione Musica

Senza collegamento la sezione Musica funziona già: incolli il link di un video o di una playlist **pubblica o non in elenco** e il player ufficiale di YouTube la riproduce.

Il collegamento serve solo per:
- importare **tutte le tue playlist**, comprese quelle **private** e i **«Video che mi piacciono»**;
- **cercare** brani direttamente dall'app.

L'app chiede a Google solo il permesso di **lettura** (`youtube.readonly`). L'accesso è lo stesso del calendario (vedi [CALENDARIO.md](CALENDARIO.md)): un solo ID client per tutta l'app. Il token dura un'ora, resta in questo browser e non entra nel backup.

## Una volta sola: creare l'ID client (gratis, ~10 minuti)

1. Vai su <https://console.cloud.google.com/> con il tuo account Google e crea un progetto (es. «TARS»).
2. **API e servizi → Libreria** → cerca **YouTube Data API v3** → **Abilita**.
3. **API e servizi → Schermata consenso OAuth** (o «Google Auth Platform»):
   - tipo utente **Esterno**, nome app «TARS», la tua email come contatto;
   - lascia l'app in modalità **Test** e in **Utenti di test** aggiungi il tuo indirizzo Gmail (quello del canale YouTube).
4. **API e servizi → Credenziali → Crea credenziali → ID client OAuth**:
   - tipo **Applicazione web**;
   - **Origini JavaScript autorizzate**: l'indirizzo da cui apri l'app, senza `/` finale, es. `https://boto-tuonome.pages.dev` (se cambi sito aggiungi quello nuovo, vedi `cloudflare/PRIVATO.md`);
   - niente URI di reindirizzamento.
5. Copia l'**ID client** (finisce con `.apps.googleusercontent.com`).

## Nell'app

Musica → «Collega il tuo account YouTube» → incolla l'ID client → **Collega e importa playlist** → scegli il tuo account e consenti.
Google mostrerà l'avviso «app non verificata»: è normale per un'app in modalità Test usata solo da te (Avanzate → Vai a TARS).

Per aggiornare le playlist dopo averle modificate su YouTube, ripremi lo stesso pulsante.

## Se hai YouTube Premium

- Nel player dell'app le **pubblicità** non dovrebbero comparire se nello stesso browser sei connesso a YouTube con l'account Premium.
- **Riproduzione a schermo spento e download** restano solo nelle app ufficiali YouTube / YouTube Music: il player incorporato non li riceve.
- Per averli usa il pulsante **↗ YT Music**: mette in pausa il player e apre lo stesso brano (o la playlist) nell'app YouTube Music, dove Premium funziona per intero.

## Limiti reali

- **Schermo spento / app in background**: su telefono il browser mette in pausa il player di YouTube quando blocchi lo schermo o passi a un'altra app. La riproduzione in background è una funzione di YouTube Premium valida solo nelle app YouTube/YouTube Music, non nei player incorporati.
- Il player deve restare **visibile** (termini di YouTube): per questo, se esci dalla sezione mentre suona, resta un mini player in basso a destra.
- Alcuni video (spesso videoclip ufficiali) hanno l'**incorporamento disabilitato** dal proprietario: vengono saltati in automatico.
- Senza Premium le **pubblicità** possono comparire come su YouTube.
- Le playlist importate sono lette fino a 200 brani ciascuna. Le playlist «Mi piace» di **YouTube Music** (brani musicali) e le playlist automatiche («Mix») non sono accessibili dalle API.
- Quota gratuita API: 10.000 unità al giorno; una ricerca costa 100 unità (≈100 ricerche/giorno), l'importazione pochi punti.
