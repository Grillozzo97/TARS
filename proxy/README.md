# Proxy di BOTO (Cloudflare Worker, gratuito)

Serve a non mettere la chiave API dentro l'app: la chiave resta su Cloudflare, l'app conosce solo una password.

1. Crea la chiave: su https://platform.claude.com accedi, aggiungi un metodo di pagamento e un po' di credito (Billing), poi in **API Keys** crea una chiave `sk-ant-...`. In **Limits** imposta un limite di spesa mensile (es. 5 $).
2. Crea il Worker: su https://dash.cloudflare.com (account gratuito) vai in **Workers & Pages > Create > Worker**, chiamalo `boto-proxy`, premi **Deploy**, poi **Edit code**: incolla il contenuto di `worker.js` al posto di quello esistente e premi **Deploy**.
3. Nel Worker, **Settings > Variables and Secrets**, aggiungi:
   - `ANTHROPIC_API_KEY` (tipo Secret): la chiave del punto 1
   - `BOTO_PASS` (tipo Secret): una password lunga inventata da te
   - `ALLOWED_ORIGIN` (tipo Text): l'indirizzo da cui apri l'app, es. `https://grillozzo97.github.io` (senza `/` finale)
4. Nell'app: apri **Parla con BOTO > Intelligenza artificiale**, scegli **Claude tramite il mio proxy**, incolla l'indirizzo del Worker (es. `https://boto-proxy.<tuo-nome>.workers.dev`) e la password, poi **Prova**.

Il piano gratuito di Cloudflare include 100.000 richieste al giorno: per BOTO basta e avanza.
