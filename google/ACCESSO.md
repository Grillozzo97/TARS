# Accesso con Google: gli stessi dati su ogni dispositivo

BOTO si apre su una schermata d'ingresso:

- **Accedi con Google**: ritrovi agenda, diario, finanze, abitudini, flashcard, libreria musicale, memoria di BOTO e impostazioni. Si fa una volta per dispositivo.
- **Entra senza accesso**: BOTO parte vuoto e ciò che scrivi resta in quel browser.

## Che cosa protegge i dati

Il sito e il codice sono **pubblici**: chiunque può aprire il link. La schermata d'ingresso da sola non protegge nulla. I dati però non sono nel sito: stanno in una cartella nascosta del **tuo Google Drive** (`appDataFolder`), che si legge solo entrando con il tuo account, e in copia nei browser dove hai fatto l'accesso.

- Chi usa il tuo telefono o computer sbloccato vede BOTO già aperto. Su un dispositivo non tuo, alla fine usa **📅 → Dati → Esci e svuota questo dispositivo**.
- Attiva la verifica in due passaggi sul tuo account Google.
- Non scrivere dati che identificano i pazienti.

## Preparazione, una volta sola

1. Crea l'ID client seguendo [CALENDARIO.md](CALENDARIO.md). Se l'hai già per la Musica o il Calendario, usa quello.
2. Nello stesso progetto Google: **API e servizi → Libreria → Google Drive API → Abilita**.
3. Nella schermata d'ingresso apri **Prima configurazione**, incolla l'ID client e premi **Accedi con Google**. Lascia spuntate le caselle.

L'ID client non è un segreto. Scritto nella costante `DEF` di `google.js`, evita di incollarlo su ogni nuovo dispositivo.

## Come funziona

- I dati partono pochi secondi dopo ogni modifica e si aggiornano quando riapri BOTO. Se due dispositivi cambiano cose diverse, le modifiche si uniscono; se cambiano la stessa voce, vale l'ultima sincronizzata.
- Il permesso di Google dura **un'ora**. Poi il primo tocco nella home lo rinnova: si apre una finestra di Google che di solito si chiude da sola. Senza rete BOTO funziona lo stesso e sincronizza dopo.
- Le **chiavi segrete** (Gemini, Claude, collegamento al Foglio) restano sul dispositivo, a meno che non spunti **Porta anche le chiavi segrete** in 📅 → Dati.
- Gli eventi del calendario non passano da qui: stanno su Google Calendar.
- Per cancellare i dati da Drive: [drive.google.com](https://drive.google.com) → Impostazioni → **Gestisci app** → BOTO/TARS → **Elimina i dati nascosti dell'app**.
