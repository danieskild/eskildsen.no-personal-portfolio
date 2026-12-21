# eskildsen.no

Daniels personlige nettside. Ren HTML, CSS og JavaScript, med PHP bare til kontaktskjemaet. Ingen byggesteg og ingen npm. Ligger på one.com.

Svar Daniel på norsk.

## Kommandoer

- `python3 scripts/forhandsvis.py`: vis siden på http://localhost:8000
- `python3 scripts/publiser.py --diff`: vis forskjellen mellom repoet og den ekte siden
- `/publiser`: publiser. Bare Daniel starter denne.

## Filer

| Fil | Innhold |
|---|---|
| `index.html` | Hele forsiden, med JavaScript nederst i fila |
| `style.css` | Design, med farger og størrelser som variabler øverst |
| `base.css` | Reset og grunnstiler |
| `i18n.js` | Alle tekster på norsk (`no`) og engelsk (`en`) |
| `send-mail.php` | Tar imot kontaktskjemaet |
| `hacker/` | Liten terminal-side |
| `predictions-site/` | Fotballprediksjoner, publiseres til `/predictions/` |

## Regler

- **Repoet er offentlig.** Aldri commit passord, `.env.deploy` eller finansfiler.
- **Tekst på forsiden endres tre steder:** i `index.html` og under både `no` og `en` i `i18n.js`. Elementene kobles med `data-i18n`.
- **Når `i18n.js` endres,** øk `?v=` på script-taggen i `index.html`, ellers kan besøkende få gammel fil.
- **Bruk CSS-variablene** i `style.css`. Sjekk både mørkt og lyst tema, og mobilbredde.
- **Feltene i kontaktskjemaet** valideres både i `index.html` og `send-mail.php`. Hold dem like.
- **Nye filer på forsiden** må legges til i `PUBLISERES` i `scripts/publiser.py`, ellers blir de ikke publisert.

## Ligger bare på serveren

Ikke lag, slett eller overskriv disse herfra:

- `finance.html`, `market-data.php`, `beholdning.csv`, `.market-data-cache.json`: finanssiden. `finance.html` henter `beholdning.csv` direkte i nettleseren, så å sperre CSV-fila alene stopper siden.
- `predictions/data/predictions.json`: lages utenfor repoet og er nyere enn kopien i `predictions-site/data/`, som er eksempeldata for lokal visning.
- `.htaccess`: HTTPS og adresser uten `.html`.
- `onewebmedia/`, `onewebstatic/`, `sendmail.php`: fra one.coms Website Builder.
