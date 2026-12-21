# Far parlare BOTO con un'IA

## Gemini, gratis (consigliato per iniziare)

1. Vai su https://aistudio.google.com e accedi con il tuo account Google.
2. Premi **Get API key** e poi **Create API key** (crea anche un progetto se te lo chiede). Copia la chiave `AIza...`. Non serve carta di credito: senza fatturazione resti nel livello gratuito e non paghi nulla.
3. Nell'app: **Parla con BOTO > Intelligenza artificiale**, scegli **Gemini gratis, chiave su questo dispositivo**, incolla la chiave e premi **Prova**. L'elenco dei modelli si aggiorna con quelli disponibili per la tua chiave.

Cose da sapere sul livello gratuito:
- I limiti (richieste al minuto e al giorno) li decide Google per modello e cambiano nel tempo: li vedi su https://aistudio.google.com/rate-limit. Quando finiscono BOTO lo dice e risponde in locale; la quota giornaliera si azzera a mezzanotte (ora del Pacifico, le 9 in Italia). Una domanda che usa strumenti (aprire sezioni, leggere dati, salvare appunti) consuma 2-3 richieste.
- Nel livello gratuito Google può usare domande e risposte per migliorare i suoi prodotti, e possono leggerle revisori umani. Non scrivere a BOTO dati di pazienti o informazioni riservate.
- La chiave salvata nel browser è comoda ma chi usa il dispositivo può leggerla. Per tenerla fuori dall'app usa il proxy qui sotto con `GEMINI_API_KEY` e scegli **Gemini gratis tramite il mio proxy**.

## Proxy (Cloudflare Worker, gratuito)

Serve a non mettere la chiave API dentro l'app: la chiave resta su Cloudflare, l'app conosce solo una password.

1. (Solo per Claude, a pagamento) Crea la chiave: su https://platform.claude.com accedi, aggiungi un metodo di pagamento e un po' di credito (Billing), poi in **API Keys** crea una chiave `sk-ant-...`. In **Limits** imposta un limite di spesa mensile (es. 5 $).
2. Crea il Worker: su https://dash.cloudflare.com (account gratuito) vai in **Workers & Pages > Create > Worker**, chiamalo `boto-proxy`, premi **Deploy**, poi **Edit code**: incolla il contenuto di `worker.js` al posto di quello esistente e premi **Deploy**.
3. Nel Worker, **Settings > Variables and Secrets**, aggiungi:
   - `GEMINI_API_KEY` (tipo Secret): la chiave gratuita di Google AI Studio (per Gemini)
   - `ANTHROPIC_API_KEY` (tipo Secret): la chiave del punto 1 (solo se usi Claude)
   - `BOTO_PASS` (tipo Secret): una password lunga inventata da te
   - `ALLOWED_ORIGIN` (tipo Text): l'indirizzo da cui apri l'app, es. `https://boto-tuonome.pages.dev` (senza `/` finale; se cambi sito aggiornalo, vedi `cloudflare/PRIVATO.md`)
4. Nell'app: apri **Parla con BOTO > Intelligenza artificiale**, scegli **Gemini gratis tramite il mio proxy** (o **Claude tramite il mio proxy**), incolla l'indirizzo del Worker (es. `https://boto-proxy.<tuo-nome>.workers.dev`) e la password, poi **Prova**.

Il piano gratuito di Cloudflare include 100.000 richieste al giorno: per BOTO basta e avanza.
