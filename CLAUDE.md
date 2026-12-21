# eskildsen.no

Daniels personlige nettside. Ren HTML, CSS og JavaScript, med PHP bare til kontaktskjemaet. Ingen byggesteg og ingen npm. Ligger på one.com.

Svar Daniel på norsk.

## Fra endring til nettside

Alt som kommer inn på `main`, går live på https://eskildsen.no etter et par minutter. Å merge er å publisere.

1. Hent siste versjon før du begynner: `git fetch origin && git merge origin/main`. Main kan ha fått endringer fra one.com.
2. Jobb på en egen branch, og vis Daniel endringen med `python3 scripts/forhandsvis.py` eller skjermbilder.
3. Push og lag en pull request.
4. Når Daniel ber om å publisere, følg `/publiser`. Ikke merge eller push til `main` uten at han har sagt ja til akkurat den endringen.

Synken ligger i `.github/workflows/synk.yml` og `scripts/synk.py`. Den kjører ved hver merge og hver time:

- Endret i `main`: lastes opp til one.com. Filer som slettes i `main`, slettes også der.
- Endret direkte på one.com: commites til `main`.
- Endret begge steder: synken stopper uten å endre noe. Slå sammen versjonene for hånd.

Branchen `live` er en kopi av nettsiden slik den er nå, og historikken er alle tidligere versjoner. Bare synken skal skrive til den. Angre en publisering med `git revert` på en ny branch, og merge den.

## Filer

| Fil | Innhold |
|---|---|
| `index.html` | Hele forsiden, med JavaScript nederst i fila |
| `style.css` | Design, med farger og størrelser som variabler øverst |
| `base.css` | Reset og grunnstiler |
| `i18n.js` | Alle tekster på norsk (`no`) og engelsk (`en`) |
| `send-mail.php` | Tar imot kontaktskjemaet |

## Regler

- **Repoet er offentlig.** Aldri commit passord eller finansfiler. SFTP-passordet ligger bare i GitHub Secrets.
- **Tekst på forsiden endres tre steder:** i `index.html` og under både `no` og `en` i `i18n.js`. Elementene kobles med `data-i18n`.
- **Når `i18n.js`, `style.css` eller `base.css` endres,** øk `?v=` på taggen i `index.html`, ellers kan besøkende få gammel fil.
- **Bruk CSS-variablene** i `style.css`. Sjekk både mørkt og lyst tema, og mobilbredde.
- **Kjør `python3 -m unittest discover -s scripts`** når du endrer synken.
- **Feltene i kontaktskjemaet** valideres både i `index.html` og `send-mail.php`. Hold dem like.
- **Nye filer publiseres automatisk,** unntatt det `IKKE_NETTSIDE` i `scripts/synk.py` utelater: punktumfiler, `scripts/`, `docs/`, `.md`, `.py` og `.csv`.

## Ligger bare på serveren

Disse synkes ikke. Nye filer som lages direkte på one.com, hentes heller ikke automatisk.

- `.htaccess`: HTTPS og adresser uten `.html`.
- `onewebmedia/`, `onewebstatic/`, `sendmail.php`: fra one.coms Website Builder.
