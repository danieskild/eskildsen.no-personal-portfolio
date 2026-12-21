# eskildsen.no-personal-portfolio
Personal portfolio website for eskildsen.no

## Slik henger det sammen

```
Claude Code  ->  pull request  ->  main  <->  one.com
```

Når en pull request merges til `main`, lastes endringen opp til one.com. Filer som endres direkte på one.com, hentes tilbake til `main` hver time. Er samme fil endret begge steder, stopper synken uten å overskrive noe.

Status ligger under [Actions](https://github.com/danieskild/eskildsen.no-personal-portfolio/actions). Der kan synken også startes for hånd med «Run workflow».

GitHub slår av timekjøringen hvis repoet står uten aktivitet i 60 dager. Slå den på igjen under Actions. Publisering ved merge virker uansett.

## Oppsett

Synken trenger tre hemmeligheter under Settings > Secrets and variables > Actions: `SFTP_HOST`, `SFTP_USER` og `SFTP_PASS`. Verdiene kommer fra one.com: Control Panel > Advanced settings > SSH & SFTP.

Vis siden lokalt med `python3 scripts/forhandsvis.py`, og åpne http://localhost:8000.
