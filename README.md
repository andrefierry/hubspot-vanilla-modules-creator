# HubSpot + Vite — template moduli

Template per sviluppare moduli HubSpot in locale con **Vite**, **Tailwind CSS** e **GSAP**, e deployarli con la **HubSpot CLI**.

---

## Comandi rapidi

Tutti i comandi globali vanno eseguiti dalla **root** del progetto.

| Comando | Cosa fa |
|---|---|
| `npm run new -- <nome>` | Crea un modulo completo (Vite + HubSpot + Tailwind) |
| `npm run build` | Builda tutti i moduli in `modules/` |
| `npm run deploy` | Build + upload su HubSpot |
| `npm run watch` | Sync automatico `hs-src/` → HubSpot al salvataggio |
| `npm run sync` | Aggiorna i path in `module.html` dopo cambio in `hs.config.json` |

### Dev locale di un singolo modulo

```bash
cd modules/<nome>
npm install    # solo la prima volta, o se cloni il repo con moduli già presenti
npm run dev
```

Apri l'URL indicato nel terminale (di solito `http://localhost:5173/`).

### Esempio: primo modulo

```bash
npm run new -- hero
cd modules/hero && npm run dev
```

---

## Prerequisiti

- **Node.js** 18+
- **HubSpot CLI** installata e autenticata:

```bash
npm install -g @hubspot/cli
hs account auth
```

La configurazione account è globale in `~/.hscli/config.yml`. Per usare un account diverso in questo progetto, crea un file `.hsaccount` nella root con l'ID del portale.

---

## Nuovo sito / nuovo cliente

1. Copia o clona questo repository
2. Modifica `hs.config.json`:

```json
{
  "dest": "/nome-cliente"
}
```

3. Se hai già moduli con path vecchi: `npm run sync`
4. Crea il primo modulo: `npm run new -- hero`
5. Deploy: `npm run deploy`

---

## Struttura del progetto

```
.
├── hs.config.json          # Percorso HubSpot (un solo posto da cambiare)
├── package.json            # Script globali (nessuna dipendenza npm in root)
├── scripts/                # Automazioni (new, build, deploy, watch, sync)
├── templates/module/       # Template per npm run new
│
├── modules/                  # Sorgente Vite — sviluppo in Cursor
│   └── <nome>/
│       ├── index.html      # Preview locale (HTML statico)
│       ├── src/main.js     # JavaScript + GSAP
│       ├── src/style.css   # Tailwind + stili custom
│       └── vite.config.js
│
└── hs-src/                   # Output HubSpot — viene caricato con la CLI
    ├── modules/
    │   └── <nome>.module/
    │       ├── module.html   # Markup HubL + require_css/js
    │       ├── fields.json
    │       └── meta.json
    └── assets/
        └── <nome>/
            ├── index.js      # Generato dalla build Vite
            └── index.css     # Generato dalla build Vite
```

---

## Come funziona

### Due mondi, un flusso

| Ambiente | File | Ruolo |
|---|---|---|
| **Locale (Vite)** | `modules/<nome>/index.html` | Pagina di prova per sviluppare JS/CSS |
| **HubSpot** | `hs-src/modules/<nome>.module/module.html` | Markup reale con HubL e campi modulo |

Il JavaScript e il CSS sono **condivisi**: li scrivi in `modules/<nome>/src/` e la build li compila in `hs-src/assets/<nome>/`.

HubSpot carica quegli asset tramite `require_css` e `require_js` nel `module.html`.

### Cosa viene uploadato

`npm run deploy` carica solo la cartella `hs-src/` verso il percorso definito in `hs.config.json`.

**Non** vengono caricati (grazie a `.hsignore`):

- `modules/` (sorgente Vite)
- `templates/`
- `scripts/`
- `node_modules/`

### Build Vite

Ogni modulo usa Vite in modalità **library**: la build produce solo `index.js` e `index.css` (nomi fissi, senza hash), pronti per HubSpot.

### Tailwind CSS

Tailwind è già configurato nel template. In `style.css` di ogni modulo:

```css
@import "tailwindcss";

@source "../index.html";
@source "../../../hs-src/modules/<nome>.module/module.html";
```

**Importante:** le classi Tailwind usate solo in `module.html` devono essere raggiungibili da `@source`, altrimenti vengono eliminate in build.

### Due HTML da tenere allineati

Quando cambi il markup:

1. **`index.html`** — stesso HTML, testo statico per la preview locale
2. **`module.html`** — stesso HTML, ma con HubL (`{{ module.titolo }}`) e i `require_css`/`require_js`

Classi CSS e struttura DOM devono coincidere; i valori dinamici vivono solo in `module.html`.

---

## Workflow quotidiano

```
1. npm run new -- <nome>        # solo per moduli nuovi
2. cd modules/<nome> && npm run dev   # sviluppo JS/CSS/layout
3. Allinea module.html in hs-src/     # quando cambi markup
4. npm run build                # opzionale, test build
5. npm run deploy               # build + upload HubSpot
```

Per lavorare in continuo su `module.html` e file HubSpot:

```bash
npm run watch
```

---

## Configurazione HubSpot (`hs.config.json`)

```json
{
  "dest": "/VITE"
}
```

`dest` è la cartella nel Design Manager dove finisce tutto `hs-src/`.

| Script | Usa `dest` per |
|---|---|
| `npm run deploy` | `hs cms upload hs-src <dest>` |
| `npm run watch` | `hs cms watch hs-src <dest>` |
| `npm run new` | Path negli asset in `module.html` |
| `npm run sync` | Aggiorna moduli già esistenti |

---

## Creare un modulo (`npm run new`)

Lo script `scripts/new-module.mjs`:

1. Copia `templates/module/` → `modules/<nome>/`
2. Crea `hs-src/modules/<nome>.module/` (via HubSpot CLI o manualmente)
3. Scrive `module.html` e `fields.json`
4. Esegue `npm install` e `npm run build`

Il nome deve essere lowercase con trattini (es. `hero`, `cta-banner`).

---

## Git: cosa committare

| Committare | Ignorato (`.gitignore`) |
|---|---|
| `hs-src/modules/` | `node_modules/` |
| `templates/`, `scripts/` | `modules/*` (sorgente locale) |
| `hs.config.json` | `hs-src/assets/*` (output build) |
| `.hsignore`, `.gitignore` | `package-lock.json` nei moduli |

I moduli in `modules/` sono sorgente di sviluppo: se lavori in team, valuta se versionarli rimuovendo `modules/*` dal `.gitignore`.

Gli asset in `hs-src/assets/` sono generati dalla build e di solito non vanno in git.

---

## Risoluzione problemi

### `npm run dev` — niente CSS/JS in preview

- Verifica che `index.html` punti a `/src/main.js`
- Verifica che `main.js` importi `./style.css`
- Controlla errori nel terminale di Vite e nella Console del browser (F12)

### Upload HubSpot fallisce

- Non caricare `dist/` o `modules/` direttamente in una cartella `.module`
- Usa sempre `npm run deploy` (carica `hs-src/`)
- Un modulo HubSpot accetta solo `module.html`, `module.css`, `module.js`, `meta.json`, `fields.json`

### Tailwind manca classi su HubSpot

Aggiungi il file che contiene le classi in `@source` dentro `style.css`, poi ribuilda.

### Build senza moduli

```
Nessun modulo da buildare. Crea il primo con: npm run new -- <nome>
```

---

## Riferimenti

- [HubSpot CMS CLI](https://developers.hubspot.com/docs/developer-tooling/local-development/hubspot-cli/commands/cms-commands)
- [Moduli HubSpot — file](https://developers.hubspot.com/docs/cms/reference/modules/files)
- [Tailwind CSS v4 + Vite](https://tailwindcss.com/docs/installation/using-vite)
# hubspot-vanilla-modules-creator
