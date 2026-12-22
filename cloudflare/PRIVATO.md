# Rendere BOTO privato (Cloudflare Pages + Access)

Risultato: l'app si apre solo dopo il login con un codice inviato alla tua email, e il codice su GitHub non è più pubblico. Costo: zero. Tempo: circa 30 minuti.

**Segui l'ordine.** Il repository diventa privato solo alla fine: con il piano gratuito di GitHub, in quel momento il vecchio sito `https://grillozzo97.github.io/TARS/` viene spento da solo.

Prima di iniziare unisci a `main` la PR che contiene questa guida.

## 1. Salva i tuoi dati

Attività, diario, impostazioni e chiavi sono salvati nel browser e **legati all'indirizzo del sito**: sul nuovo indirizzo l'app parte vuota.

1. Apri l'app **dal posto in cui la usi di solito** (l'icona sul telefono, non un altro browser).
2. **Impostazioni → Account e dati → Esporta backup (JSON)**.
3. Controlla che il file `tars-backup-….json` ci sia davvero. Se usi l'app su più dispositivi, esporta da ognuno: l'importazione sostituisce i dati, non li unisce.

⚠️ Il backup contiene anche le chiavi API e le password salvate nell'app: non inviarlo a nessuno e cancellalo a lavoro finito.

## 2. Pubblica l'app su Cloudflare Pages

1. Accedi a <https://dash.cloudflare.com> (lo stesso account del proxy, se lo hai già) → **Workers & Pages** → **Create application**.
2. In fondo alla pagina scegli **Get started** / **Continue to Pages** → **Import an existing Git repository**. Attenzione: la schermata principale crea un *Worker*, a te serve *Pages*.
3. Scegli **GitHub**, autorizza Cloudflare e concedi l'accesso **solo al repository TARS** → **Begin setup**.
4. Compila così:

   | Campo | Valore |
   |---|---|
   | Project name | un nome a tua scelta, es. `boto-tuonome` (diventa l'indirizzo) |
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | vuoto |
   | Build output directory | `/` |

5. **Save and Deploy**. Annota l'indirizzo, es. `https://boto-tuonome.pages.dev`: qui sotto è «NUOVO-INDIRIZZO».

Da ora ogni modifica unita a `main` si pubblica da sola. Finché non finisci il punto 3 il nuovo sito è ancora aperto a tutti: non inserirci ancora nulla.

## 3. Attiva il login (Access)

**Zero Trust, una volta sola.** Nel menu di Cloudflare apri **Zero Trust**, scegli un nome per il team e il piano **Free**. Cloudflare chiede un metodo di pagamento anche per il piano gratuito, ma non addebita nulla.

**Codice via email.** **Zero Trust → Integrations → Identity providers → Add new identity provider → One-time PIN**.

**Proteggi il sito.** L'interruttore di Pages, da solo, protegge soltanto le anteprime: servono tutti questi passaggi.

1. **Workers & Pages** → il tuo progetto → **Settings** → **Enable access policy**.
2. Accanto alla policy premi **Manage** → in **Access → Applications** scegli il progetto → **Configure**.
3. In **Public hostname**, campo **Subdomain**, cancella l'asterisco `*` → **Save**. Se dà errore, cambia prima **Application name** (es. `BOTO`).
4. Torna al progetto Pages → **Settings → General** e premi di nuovo **Enable access policy**: così restano protette anche le anteprime.
5. In **Zero Trust → Access controls → Applications** devono esserci **due** applicazioni: `NUOVO-INDIRIZZO` e `*.NUOVO-INDIRIZZO`.

**Solo tu.** In entrambe le applicazioni controlla che ci sia una sola policy, con azione **Allow** e regola **Include → Emails → la tua email**. Togli ogni altra regola (niente «Everyone»).

**Durata.** In entrambe imposta **Session Duration** su **1 month**, altrimenti dovrai rifare il login ogni 24 ore.

## 4. Verifica

- Apri NUOVO-INDIRIZZO in una finestra in incognito: deve comparire il login di Cloudflare, **non** l'app.
- Inserisci la tua email: arriva un codice valido 10 minuti, e l'app si apre.
- Riprova in un'altra finestra in incognito con un'email diversa: il sito dirà comunque di aver inviato il codice, ma non arriverà nulla. È normale.
- Prova anche un indirizzo di anteprima (nel progetto, scheda **Deployments**): deve chiedere il login.

Se l'app si apre senza login, fermati e ricontrolla il punto 3.

## 5. Aggiorna i servizi collegati

Salta quelli che non usi. «Origine» significa NUOVO-INDIRIZZO con `https://` e **senza** `/` finale.

- **Proxy di BOTO**: Cloudflare → **Workers & Pages → boto-proxy → Settings → Variables and Secrets** → `ALLOWED_ORIGIN` = nuova origine → **Deploy**. Da qui il proxy smette di rispondere al vecchio sito. Non mettere il proxy dietro Access: è già protetto da `BOTO_PASS`.
- **YouTube / Google**: <https://console.cloud.google.com> → **API e servizi → Credenziali** → il tuo ID client → **Origini JavaScript autorizzate** → aggiungi la nuova origine. Gli URI di reindirizzamento restano vuoti. Può servire qualche minuto prima che valga.
- **Chiave Gemini**: solo se l'avevi limitata a certi siti web, aggiungi il nuovo indirizzo.
- **Diario su Google Sheet, Obsidian**: niente da cambiare.

## 6. Sposta l'app sul telefono

1. Apri NUOVO-INDIRIZZO in Chrome (Android) o Safari (iPhone) e fai il login.
2. Installa: Chrome **⋮ → Aggiungi a schermata Home / Installa app**; Safari **Condividi → Aggiungi alla schermata Home**.
3. Apri l'app **dalla nuova icona**. Su iPhone l'app installata ha una memoria separata da Safari, quindi potrebbe richiedere un altro login.
4. **Impostazioni → Account e dati → Importa backup** e scegli il file del punto 1.
5. Controlla attività, diario e una risposta di BOTO. Concedi di nuovo il microfono se richiesto.
6. Solo adesso elimina la vecchia icona.

## 7. Rendi privato il repository

Solo se i punti 4 e 6 funzionano.

1. <https://github.com/Grillozzo97/TARS/settings> → in fondo, **Danger Zone → Change visibility → Make private** e conferma.
2. Apri `https://grillozzo97.github.io/TARS/` in incognito: deve dare errore 404 (può volerci qualche minuto).
3. Alla modifica successiva controlla che in Cloudflare, scheda **Deployments**, compaia una nuova pubblicazione.
4. Cancella il file di backup dal telefono, o conservalo in un posto sicuro.

## Se qualcosa non va

- **Il codice non arriva**: guarda nello spam, poi verifica che l'email nella policy sia scritta esattamente uguale.
- **Chrome non propone di installare l'app**: ricarica la pagina dopo il login. Se non basta, crea in Access un'applicazione per i soli percorsi `/manifest.webmanifest`, `/icon-192.png` e `/icon-512.png` con azione **Bypass → Everyone**: sono solo nome e icone, nessun dato.
- **BOTO risponde «Origine non ammessa» o non si collega**: `ALLOWED_ORIGIN` non coincide con l'indirizzo (attenzione allo `/` finale).
- **YouTube dice `origin_mismatch`**: manca la nuova origine nell'ID client.
- **Uscire da un dispositivo**: apri `NUOVO-INDIRIZZO/cdn-cgi/access/logout`.

## Cosa protegge e cosa no

- Access protegge il sito, la visibilità privata protegge il codice. I tuoi dati non erano pubblici nemmeno prima: stanno nel browser (e nel tuo Google Sheet, se collegato).
- Senza rete l'app installata si apre dalla copia salvata, senza chiedere il login: chi ha in mano il telefono sbloccato la vede. Usa il blocco schermo.
- Chi avesse già copiato o «forkato» il repository quando era pubblico conserva la sua copia.

Fonti: [Access su pages.dev](https://developers.cloudflare.com/pages/platform/known-issues/), [Pages da Git](https://developers.cloudflare.com/pages/get-started/guide/), [configurazione Zero Trust](https://developers.cloudflare.com/cloudflare-one/setup), [codice via email](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/), [visibilità GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).
