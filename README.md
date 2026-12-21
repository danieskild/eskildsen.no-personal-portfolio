# eskildsen.no-personal-portfolio
Personal portfolio website for eskildsen.no

## Jobbe med siden

```sh
git clone https://github.com/danieskild/eskildsen.no-personal-portfolio
cd eskildsen.no-personal-portfolio
claude
```

Vis siden lokalt med `python3 scripts/forhandsvis.py`, og åpne http://localhost:8000.

## Sette opp publisering (én gang, på Mac)

1. Slå på SFTP hos one.com: Control Panel > Advanced settings > SSH & SFTP. Velg et passord via e-posten derfra.
2. Kjør `cp .env.deploy.example .env.deploy` og fyll inn detaljene fra samme side.
3. Koble til én gang i Terminal for å godkjenne serveren: `sftp -P PORT BRUKER@HOST`. Bruk `pwd` og `ls` til å finne mappen med `index.html`, og skriv den inn som `SFTP_ROOT`.
4. Lagre passordet i Nøkkelring. Kommandoen spør om det, så det havner ikke i historikken:

   ```sh
   security add-generic-password -s eskildsen-sftp -a BRUKER -w
   ```

5. Test med `python3 scripts/publiser.py`. Den viser bare forskjeller og laster ikke opp noe.

Deretter publiserer du med `/publiser` i Claude Code.
