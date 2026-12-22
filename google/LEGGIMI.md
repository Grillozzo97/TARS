# Diario di BOTO su Google Sheet

Gli appunti che detti a BOTO (o scrivi nella scheda Diario) restano sempre nel browser. Se vuoi, l'app li copia anche in un **Google Sheet tuo**, una riga per appunto: lo apri da Drive, lo modifichi, lo scarichi in Excel. Ci vogliono circa 5 minuti, una volta sola.

1. Crea un nuovo Foglio Google (es. "TARS Diario") su https://sheets.new
2. Menu **Estensioni → Apps Script**. Cancella il codice presente e incolla tutto il contenuto di `google/Codice.gs`. Salva (icona del disco).
3. In alto scegli la funzione **setup** e premi **Esegui**. Google chiede le autorizzazioni: accetta (è il tuo script, accede solo a questo foglio). Apri **Registro di esecuzione**: copia la **chiave segreta**.
4. **Esegui il deployment → Nuovo deployment → tipo "App web"**.
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque** (serve perché l'app possa scrivere; senza la chiave segreta nessuno legge o scrive nulla)
   - Premi **Esegui il deployment** e copia l'**URL dell'app web** (finisce con `/exec`).
5. Nell'app: scheda **Diario** → **Google ed esporta** → incolla link e chiave → **Collega**. Gli appunti già presenti vengono inviati al foglio.

## Come funziona
- Colonne: id, quando, giorno, ora, categoria, tag, testo, fonte, aggiornato.
- Puoi cambiare categoria, tag o testo direttamente nel foglio: l'app riprende le modifiche alla sincronizzazione successiva (all'apertura del Diario o con "Sincronizza ora"). Cancellare una riga la toglie anche dall'app.
- Senza rete, le modifiche restano in coda e partono appena torna la connessione.
- Se modifichi `Codice.gs`, crea una nuova versione del deployment (Gestisci deployment → modifica → Nuova versione), altrimenti resta attivo il codice vecchio.

## Finanze: foglio "Movimenti"
La sezione Finanze usa lo stesso script, lo stesso link e la stessa chiave. Nell'app: **Finanze → Foglio → Collega**. Il foglio "Movimenti" si crea da solo alla prima sincronizzazione.
- **Se avevi già pubblicato lo script per il Diario**: incolla di nuovo tutto `Codice.gs`, salva, poi **Gestisci deployment → modifica (matita) → Versione: Nuova versione → Esegui il deployment**. Link e chiave restano gli stessi.
- Colonne: id, data, tipo (spesa/entrata), importo in euro, categoria, descrizione, fonte, creato.
- Puoi aggiungere righe a mano lasciando vuoto l'id: bastano data, tipo e importo. Le modifiche e le righe cancellate arrivano anche nell'app.
- Per tenerlo accanto ai tuoi conti, apri Apps Script dal foglio delle spese che usi già: lo script tocca solo "Movimenti" e "Appunti".

## Note di sicurezza
- Chi ha link **e** chiave può leggere e scrivere gli appunti: non condividerli. Per cambiare chiave: Impostazioni progetto → Proprietà script → modifica `TOKEN`, poi aggiornala nell'app.
- Preferisci Word/Documenti? Nella stessa scheda c'è l'esportazione in testo (Markdown), che si apre in Google Documenti o Word, e in CSV per Excel.
