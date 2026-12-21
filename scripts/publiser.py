#!/usr/bin/env python3
"""Publiser eskildsen.no til one.com over SFTP.

  python3 scripts/publiser.py                       vis hva som er endret (laster ikke opp)
  python3 scripts/publiser.py --ja                  ta backup og last opp endringene
  python3 scripts/publiser.py --gjenopprett MAPPE   vis hva en backup ville lagt tilbake
  python3 scripts/publiser.py --gjenopprett MAPPE --ja

Bare filer i PUBLISERES lastes opp. Skriptet sletter aldri noe på serveren.
Passordet hentes fra macOS Nøkkelring, eller ssh spør om det. Se README.md.
"""
import argparse
import datetime
import difflib
import fnmatch
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
BACKUPER = ROT / "backups"

# (mønster i repoet, mappe i repoet, mappe på serveren)
PUBLISERES = [
    ("index.html", "", ""),
    ("style.css", "", ""),
    ("base.css", "", ""),
    ("i18n.js", "", ""),
    ("send-mail.php", "", ""),
    ("sitemap.xml", "", ""),
    ("daniel.jpg", "", ""),
    ("FancyDE.png", "", ""),
    ("FancyDETRANSPARENT.png", "", ""),
    ("android-chrome-512x512.png", "", ""),
    ("hacker/*", "", ""),
    ("predictions-site/*", "predictions-site/", "predictions/"),
]

# Vinner alltid over PUBLISERES. Predictions-dataene lages utenfor repoet.
ALDRI = [
    "predictions-site/data/*",
    "finance.html",
    "market-data.php",
    "beholdning*",
    ".market-data-cache.json",
    ".htaccess",
]


def stopp(melding):
    sys.exit("STOPP: " + melding)


def git(*args):
    r = subprocess.run(["git", "-C", str(ROT), *args], capture_output=True, text=True)
    if r.returncode:
        stopp("git feilet: " + r.stderr.strip())
    return r.stdout


def filer_som_publiseres():
    """Returner {filsti i repoet: filsti på serveren}."""
    resultat = {}
    for fil in git("ls-files", "-z").split("\0"):
        if not fil or any(fnmatch.fnmatchcase(fil, m) for m in ALDRI):
            continue
        for monster, lokal, ekstern in PUBLISERES:
            if fnmatch.fnmatchcase(fil, monster):
                resultat[fil] = ekstern + fil[len(lokal):]
                break
    return resultat


def les_oppsett():
    fil = ROT / ".env.deploy"
    if not fil.exists():
        stopp("fant ikke .env.deploy. Kopier .env.deploy.example og fyll inn (se README.md).")
    oppsett = {}
    for linje in fil.read_text(encoding="utf-8").splitlines():
        linje = linje.strip()
        if linje and not linje.startswith("#") and "=" in linje:
            navn, verdi = linje.split("=", 1)
            oppsett[navn.strip()] = verdi.strip().strip("\"'")
    for navn in ("SFTP_HOST", "SFTP_USER", "SFTP_ROOT"):
        if not oppsett.get(navn):
            stopp(navn + " mangler i .env.deploy.")
    oppsett.setdefault("SFTP_PORT", "22")
    return oppsett


def sitat(sti):
    sti = str(sti)
    if any(ord(tegn) < 32 for tegn in sti):
        stopp("ugyldig tegn i filsti: " + repr(sti))
    return '"' + sti.replace("\\", "\\\\").replace('"', '\\"') + '"'


def sftp(oppsett, kommandoer):
    """Kjør kommandoer i én SFTP-økt. Prefiks '-' betyr at feil tillates."""
    miljo = dict(os.environ, LC_ALL="C")
    if shutil.which("security"):  # macOS Nøkkelring
        miljo.update(
            SSH_ASKPASS=str(ROT / "scripts" / "askpass.sh"),
            SSH_ASKPASS_REQUIRE="force",
            ESKILDSEN_SFTP_USER=oppsett["SFTP_USER"],
        )
        miljo.setdefault("DISPLAY", ":0")
    with tempfile.NamedTemporaryFile("w", suffix=".sftp", encoding="utf-8") as batch:
        batch.write("\n".join(kommandoer) + "\n")
        batch.flush()
        r = subprocess.run(
            [
                "sftp",
                "-oBatchMode=no",  # må stå før -b, ellers kan ikke passord brukes
                "-oStrictHostKeyChecking=yes",
                "-oNumberOfPasswordPrompts=1",
                "-oConnectTimeout=20",
                "-P", oppsett["SFTP_PORT"],
                "-b", batch.name,
                oppsett["SFTP_USER"] + "@" + oppsett["SFTP_HOST"],
            ],
            capture_output=True, text=True, env=miljo,
        )
    if r.returncode:
        stopp("SFTP feilet:\n" + (r.stderr.strip() or r.stdout.strip()))
    return r.stdout + r.stderr


def ekstern_sti(oppsett, fil):
    return oppsett["SFTP_ROOT"].rstrip("/") + "/" + fil


def last_ned(oppsett, filer, mappe):
    """Hent live-versjonen av filene. Returner de som ikke finnes på serveren."""
    # Uten '-' her: feil SFTP_ROOT skal stoppe alt, ikke se ut som nye filer.
    kommandoer = ["ls " + sitat(ekstern_sti(oppsett, "index.html"))]
    for fil in filer:
        (mappe / fil).parent.mkdir(parents=True, exist_ok=True)
        kommandoer.append("-get " + sitat(ekstern_sti(oppsett, fil)) + " " + sitat(mappe / fil))
    logg = sftp(oppsett, kommandoer)
    mangler = set()
    for fil in filer:
        if (mappe / fil).exists():
            continue
        if '"' + ekstern_sti(oppsett, fil) + '" not found' not in logg:
            stopp("klarte ikke å lese " + fil + " fra serveren:\n" + logg)
        mangler.add(fil)
    return mangler


def last_opp(oppsett, filer):
    """filer: {filsti på serveren: lokal Path}. Kontrollerer resultatet etterpå."""
    kommandoer, mapper = [], []
    for fil in filer:
        for mappe in reversed(list(Path(fil).parents)[:-1]):
            if mappe.as_posix() not in mapper:
                mapper.append(mappe.as_posix())
    kommandoer += ["-mkdir " + sitat(ekstern_sti(oppsett, m)) for m in mapper]
    # index.html sist, så den aldri peker på filer som ikke er lastet opp ennå.
    for fil in sorted(filer, key=lambda f: (f.endswith("index.html"), f)):
        kommandoer.append("put " + sitat(filer[fil]) + " " + sitat(ekstern_sti(oppsett, fil)))
    sftp(oppsett, kommandoer)
    with tempfile.TemporaryDirectory() as tmp:
        last_ned(oppsett, list(filer), Path(tmp))
        feil = [f for f, lokal in filer.items()
                if not (Path(tmp) / f).exists()
                or (Path(tmp) / f).read_bytes() != lokal.read_bytes()]
    if feil:
        stopp("disse filene ble ikke like på serveren: " + ", ".join(feil))


def kjent_i_git(fil, live):
    """Er live-versjonen en versjon av fila som finnes i Git-historikken?"""
    blob = git("hash-object", "--no-filters", str(live)).strip()
    historikk = git("log", "--format=", "--raw", "--no-abbrev", "--no-renames", "-m", "--", fil)
    return blob in historikk.split()


def vis_diff(fil, live, ny):
    try:
        for linje in difflib.unified_diff(
            live.read_text(encoding="utf-8").splitlines(),
            ny.read_text(encoding="utf-8").splitlines(),
            "live/" + fil, "ny/" + fil, lineterm="", n=1,
        ):
            print("    " + linje[:200])
    except UnicodeDecodeError:
        print("    (binærfil)")


def lagre_backup(kilde, filer):
    navn = datetime.datetime.now().strftime("%Y-%m-%d_%H%M%S_%f")
    mal = BACKUPER / navn
    mal.mkdir(parents=True)
    for fil in filer:
        (mal / fil).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(kilde / fil, mal / fil)
    return mal


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--ja", action="store_true", help="last faktisk opp")
    p.add_argument("--diff", action="store_true", help="vis linjene som er endret")
    p.add_argument("--overskriv-live", action="store_true",
                   help="overskriv filer som er endret direkte på serveren")
    p.add_argument("--gjenopprett", metavar="MAPPE", help="legg tilbake en mappe fra backups/")
    valg = p.parse_args()

    if valg.gjenopprett:
        kilde = Path(valg.gjenopprett).resolve()
        if BACKUPER.resolve() not in kilde.parents or not kilde.is_dir():
            stopp("oppgi en mappe som ligger i backups/.")
        tillatt = set(filer_som_publiseres().values())
        ny = {f.relative_to(kilde).as_posix(): f for f in kilde.rglob("*") if f.is_file()}
        ukjente = sorted(set(ny) - tillatt)
        if ukjente:
            stopp("backupen har filer som ikke skal publiseres: " + ", ".join(ukjente))
        repo_sti = {}
    else:
        par = filer_som_publiseres()
        repo_sti = {ekstern: lokal for lokal, ekstern in par.items()}
        ny = {ekstern: ROT / lokal for lokal, ekstern in par.items()}
        ulagret = git("status", "--porcelain", "--", *par).strip()
        if ulagret and valg.ja:
            stopp("lagre endringene i Git (commit) først:\n" + ulagret)
        if ulagret:
            print("OBS: ikke lagret i Git ennå:\n" + ulagret + "\n")
        slettet = [f for f, sti in ny.items() if not sti.exists()]
        for f in slettet:
            del ny[f]

    oppsett = les_oppsett()
    with tempfile.TemporaryDirectory() as tmp:
        live = Path(tmp)
        mangler = last_ned(oppsett, list(ny), live)
        endret = [f for f in ny if f not in mangler
                  and (live / f).read_bytes() != ny[f].read_bytes()]
        if not endret and not mangler:
            print("Alt er likt. Ingenting å publisere.")
            return

        fremmed = [f for f in endret if repo_sti and not kjent_i_git(repo_sti[f], live / f)]
        print("Dette er ulikt på " + oppsett["SFTP_HOST"] + ":")
        for f in sorted(mangler):
            print("  NY      " + f)
        for f in sorted(endret):
            print("  ENDRET  " + f)
            if valg.diff:
                vis_diff(f, live / f, ny[f])
        if fremmed:
            print("\nOBS: disse er endret på serveren uten å være lagret i Git:")
            for f in fremmed:
                print("  " + f)

        if not valg.ja:
            print("\nIngenting er lastet opp.")
            return
        if fremmed and not valg.overskriv_live:
            stopp("hent endringene over inn i Git først, eller bruk --overskriv-live for å forkaste dem.")

        backup = lagre_backup(live, endret) if endret else None
        if backup:
            print("\nBackup: " + str(backup.relative_to(ROT)))
        last_opp(oppsett, {f: ny[f] for f in [*endret, *mangler]})
        print("Ferdig. %d fil(er) lastet opp og kontrollert." % (len(endret) + len(mangler)))
        if backup:
            print("Angre: python3 scripts/publiser.py --gjenopprett " + str(backup.relative_to(ROT)))


if __name__ == "__main__":
    main()
