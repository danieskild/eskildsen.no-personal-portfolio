---
name: publiser
description: Publiser endringer til eskildsen.no, med diff, backup og bekreftelse
disable-model-invocation: true
---

Publiser nettsiden i denne rekkefølgen:

1. Kjør `git status` og sjekk hvilken branch du er på. Er noe ikke committet, vis det og spør om det skal committes. Er du ikke på `main`, si fra og spør om det er riktig versjon.
2. Kjør `python3 scripts/publiser.py --diff`. Den laster ikke opp noe.
3. Oppsummer kort hva som blir endret på den ekte siden. Pek på alt som ser utilsiktet ut.
4. Vent på et tydelig ja fra Daniel i chatten. Et ja fra tidligere gjelder ikke for denne publiseringen.
5. Kjør `python3 scripts/publiser.py --ja`.
6. Åpne eller hent https://eskildsen.no og sjekk at endringen er synlig. Oppgi kommandoen for å angre, som skriptet skriver ut.

Hvis skriptet stopper, forklar hvorfor. Ikke last opp på en annen måte.

Hvis det melder at filer er endret på serveren uten å være i Git, vis hva som er forskjellig og spør om endringene skal hentes inn. Bruk `--overskriv-live` bare når Daniel sier at de skal forkastes.
