# Finny

## 1. Pubblicare i file (una volta sola)
Serve un indirizzo HTTPS che distribuisce solo i file: i tuoi dati non ci passano.
Con GitHub Pages: crea un account su github.com, un repository pubblico (es. `spese`), carica tutti i file di questa cartella, poi Settings > Pages > Deploy from a branch > main.
L'indirizzo sarà `https://TUONOME.github.io/spese/`.

## 2. Installare
- iPhone: apri l'indirizzo in Safari > Condividi > Aggiungi alla schermata Home.
- Android: apri in Chrome > menu ⋮ > Installa app.

Apri l'app dall'icona una volta con Internet, poi prova in modalità aereo.
Inserisci i dati solo dall'app installata: su iPhone ha una memoria separata da Safari.

## 3. Backup
**Semplice (subito):** "Salva file di backup", poi scegli OneDrive (su iPhone: Salva su File > OneDrive). Per ripristinare: "Ripristina da file".

**Diretto (facoltativo):**
1. Su entra.microsoft.com > Registrazioni app > Nuova registrazione. Serve una directory Entra: con un account Microsoft personale può essere necessario creare prima un account Azure (può chiedere una carta per la verifica).
2. Tipi di account: organizzazioni e account Microsoft personali.
3. URI di reindirizzamento: piattaforma **Applicazione a pagina singola**, con l'indirizzo esatto dell'app (barra finale compresa).
4. Autorizzazioni delegate Microsoft Graph: `Files.ReadWrite.AppFolder` e `offline_access`.
5. Copia l'ID applicazione nell'app. Non serve alcun segreto.

Dopo circa un giorno Microsoft richiede di nuovo l'accesso.
Il backup non è automatico e non è cifrato.

## Aggiornare l'app
Dopo una modifica cambia `spese-1` in `spese-2` in sw.js, poi chiudi e riapri l'app due volte.
