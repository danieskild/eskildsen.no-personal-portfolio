#!/usr/bin/env python3
"""Toveis synk mellom main på GitHub og eskildsen.no på one.com.

Kjøres av .github/workflows/synk.yml, ikke for hånd.

Branchen `live` er en kopi av nettsiden slik den var etter forrige synk. For hver
fil sammenlignes main, serveren og `live`:

  bare endret i main      -> lastes opp til one.com (eller slettes der)
  bare endret på one.com  -> commites til main
  endret begge steder     -> alt stopper, og ingenting endres
"""
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
KJENTE_VERTER = ROT / ".github" / "onecom_known_hosts"
MAKS_SLETTINGER = 10

# Alt annet i repoet publiseres. Filer og mapper som starter med punktum publiseres aldri.
IKKE_NETTSIDE = re.compile(
    r"(^|/)\.|^(scripts|docs|backups)/|\.(md|py|csv)$|^(finance\.html|market-data\.php|sendmail\.php)$"
    r"|^(predictions|onewebmedia|onewebstatic)/",
    re.IGNORECASE,
)


def stopp(melding):
    print("::error::" + melding.replace("%", "%25").replace("\n", "%0A"))
    sys.exit(1)


def git(*args, inn=None, miljo=None, tillat_feil=False):
    r = subprocess.run(["git", "-C", str(ROT), *args], input=inn, capture_output=True,
                       env=dict(os.environ, **(miljo or {})))
    if r.returncode:
        if tillat_feil:
            return None
        stopp("git %s feilet: %s" % (args[0], r.stderr.decode(errors="replace").strip()))
    return r.stdout


def er_nettside(fil):
    return not IKKE_NETTSIDE.search(fil)


def filer_i(ref):
    """{filsti: innhold} for nettsidefilene i en commit. Tom hvis den ikke finnes."""
    if git("rev-parse", "--verify", "--quiet", ref + "^{commit}", tillat_feil=True) is None:
        return {}
    filer = {}
    for rad in git("ls-tree", "-r", "-z", ref).decode().split("\0"):
        if not rad:
            continue
        info, fil = rad.split("\t", 1)
        modus, _, blob = info.split()
        if er_nettside(fil):
            if modus not in ("100644", "100755"):
                stopp(fil + " er en lenke eller et undermodul. Det støttes ikke.")
            filer[fil] = git("cat-file", "blob", blob)
    return filer


def sitat(sti):
    sti = str(sti)
    # sftp tolker disse tegnene som mønstre eller sitering.
    if re.search(r'[\x00-\x1f"\\*?\[\]]', sti):
        stopp("filnavnet kan ikke inneholde \" \\ * ? [ eller ]: " + sti)
    return '"' + sti + '"'


class Server:
    def __init__(self, tmp):
        self.tmp = Path(tmp)
        self.askpass = self.tmp / "askpass"
        self.askpass.write_text('#!/bin/sh\nprintf "%s\\n" "$SFTP_PASS"\n')
        self.askpass.chmod(0o700)
        self.rot = os.environ.get("SFTP_ROOT", "").rstrip("/") or self.finn_rot()

    def kjor(self, kommandoer):
        """Kjør kommandoer i én økt. Prefiks '-' betyr at feil tillates."""
        batch = self.tmp / "batch"
        batch.write_text("\n".join(kommandoer) + "\n", encoding="utf-8")
        r = subprocess.run(
            ["sftp",
             "-oBatchMode=no",  # må stå før -b, ellers kan ikke passord brukes
             "-oStrictHostKeyChecking=accept-new",
             "-oHashKnownHosts=yes",
             "-oUserKnownHostsFile=" + str(KJENTE_VERTER),
             "-oPubkeyAuthentication=no",
             "-oNumberOfPasswordPrompts=1",
             "-oConnectTimeout=30",
             "-P", os.environ.get("SFTP_PORT") or "22",
             "-b", str(batch),
             os.environ["SFTP_USER"] + "@" + os.environ["SFTP_HOST"]],
            capture_output=True, text=True,
            env=dict(os.environ, LC_ALL="C.UTF-8", SSH_ASKPASS=str(self.askpass),
                     SSH_ASKPASS_REQUIRE="force", DISPLAY=":0"),
        )
        if r.returncode:
            stopp("SFTP feilet:\n" + (r.stderr.strip() or r.stdout.strip()))
        return r.stdout, r.stderr

    def finn_rot(self):
        """one.com legger nettsiden i webroots/<id>. Finn den som har filene våre."""
        ut, _ = self.kjor(["pwd", "-ls -1 webroots"])
        hjem = re.search(r"Remote working directory: (.+)", ut).group(1).strip()
        navn = [l.strip().split("/")[-1] for l in ut.splitlines()
                if l.strip() and not l.startswith(("sftp>", "Remote "))]
        treff = []
        for n in navn:
            rot = hjem.rstrip("/") + "/webroots/" + n
            _, feil = self.kjor(["-ls -1 " + sitat(rot + "/" + f) for f in ("index.html", "i18n.js")])
            if "not found" not in feil:
                treff.append(rot)
        if len(treff) != 1:
            stopp("fant %d mulige mapper for nettsiden på serveren. Sett variabelen SFTP_ROOT." % len(treff))
        return treff[0]

    def sti(self, fil):
        return self.rot + "/" + fil

    def hent(self, filer):
        """{filsti: innhold, eller None hvis fila ikke finnes på serveren}."""
        mappe = Path(tempfile.mkdtemp(dir=self.tmp))
        kommandoer = ["ls " + sitat(self.sti("index.html"))]  # stopper hvis rotmappen er feil
        for i, fil in enumerate(filer):
            kommandoer.append("-get %s %s" % (sitat(self.sti(fil)), sitat(mappe / str(i))))
        _, feil = self.kjor(kommandoer)
        resultat = {}
        for i, fil in enumerate(filer):
            lokal = mappe / str(i)
            resultat[fil] = lokal.read_bytes() if lokal.exists() else None
        # Hver fil som ikke finnes gir én «not found». Andre feil skal ikke se ut som en sletting.
        mangler = [f for f, data in resultat.items() if data is None]
        if len(mangler) != sum(l.endswith("not found.") for l in feil.splitlines()):
            stopp("klarte ikke å lese alle filene fra serveren:\n" + feil)
        return resultat

    def oppdater(self, endringer):
        """{filsti: innhold, eller None for å slette}. Kontrollerer resultatet."""
        mappe = Path(tempfile.mkdtemp(dir=self.tmp))
        opp = [f for f, data in endringer.items() if data is not None]
        slett = [f for f, data in endringer.items() if data is None]
        mapper = sorted({m.as_posix() for f in opp for m in list(Path(f).parents)[:-1]})
        kommandoer = ["-mkdir " + sitat(self.sti(m)) for m in mapper]
        # HTML sist, så sidene aldri peker på filer som ikke er lastet opp ennå.
        for i, fil in enumerate(sorted(opp, key=lambda f: (f.endswith(".html"), f))):
            (mappe / str(i)).write_bytes(endringer[fil])
            (mappe / str(i)).chmod(0o644)
            kommandoer.append("put %s %s" % (sitat(mappe / str(i)), sitat(self.sti(fil))))
        kommandoer += ["rm " + sitat(self.sti(f)) for f in slett]
        tomme = {m.as_posix() for f in slett for m in list(Path(f).parents)[:-1]}
        # rmdir feiler, og skal feile, når mappen fortsatt har filer.
        kommandoer += ["-rmdir " + sitat(self.sti(m)) for m in sorted(tomme, reverse=True)]
        self.kjor(kommandoer)
        etter = self.hent(list(endringer))
        ulike = [f for f in endringer if etter[f] != endringer[f]]
        if ulike:
            stopp("disse filene ble ikke riktige på serveren: " + ", ".join(ulike))


def planlegg(main, live, server):
    opp, ned, konflikt = {}, {}, []
    for fil in sorted(set(main) | set(live)):
        m, l, s = main.get(fil), live.get(fil), server.get(fil)
        if m == s:
            continue
        if s == l:
            opp[fil] = m
        elif m == l:
            ned[fil] = s
        else:
            konflikt.append(fil)
    return opp, ned, konflikt


def commit_til_main(ned):
    for fil, data in ned.items():
        if data is None:
            (ROT / fil).unlink()
        else:
            (ROT / fil).parent.mkdir(parents=True, exist_ok=True)
            (ROT / fil).write_bytes(data)
    if ned:
        git("add", "-A", "--", *ned)
    if KJENTE_VERTER.exists():
        git("add", "--", str(KJENTE_VERTER))
    if git("diff", "--cached", "--name-only").strip():
        git("commit", "-m", "Hent endringer fra one.com" if ned else "Lagre vertsnøkkelen til one.com")
        # Avvises hvis main har fått nye commits. Da tar neste kjøring det.
        git("push", "origin", "HEAD:main")


def oppdater_live(filer):
    """Lagre hva som ligger på nettsiden som en commit på branchen `live`."""
    with tempfile.TemporaryDirectory() as tmp:
        miljo = {"GIT_INDEX_FILE": tmp + "/index"}
        rader = b""
        for fil, data in sorted(filer.items()):
            blob = git("hash-object", "-w", "--stdin", inn=data).strip()
            rader += b"100644 " + blob + b"\t" + fil.encode() + b"\0"
        git("update-index", "-z", "--index-info", inn=rader, miljo=miljo)
        tre = git("write-tree", miljo=miljo).decode().strip()
    forrige = git("rev-parse", "--verify", "--quiet", "origin/live", tillat_feil=True)
    forelder = []
    if forrige:
        if git("rev-parse", "origin/live^{tree}").decode().strip() == tre:
            return
        forelder = ["-p", forrige.decode().strip()]
    kilde = git("rev-parse", "--short", "HEAD").decode().strip()
    commit = git("commit-tree", tre, *forelder, "-m", "Nettsiden etter synk med " + kilde).decode().strip()
    git("push", "origin", commit + ":refs/heads/live")


def rapport(linjer):
    print("\n".join(linjer))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("\n".join(linjer) + "\n")


def main():
    if not all(os.environ.get(n) for n in ("SFTP_HOST", "SFTP_USER", "SFTP_PASS")):
        melding = "SFTP_HOST, SFTP_USER og SFTP_PASS må legges inn under Settings > Secrets and variables > Actions."
        if os.environ.get("GITHUB_EVENT_NAME") == "schedule":
            print("::warning::" + melding)
            return
        stopp(melding)

    main_filer, live = filer_i("HEAD"), filer_i("origin/live")
    if "index.html" not in main_filer:
        stopp("index.html mangler i main.")
    with tempfile.TemporaryDirectory() as tmp:
        server = Server(tmp)
        pa_server = server.hent(sorted(set(main_filer) | set(live)))
        opp, ned, konflikt = planlegg(main_filer, live, pa_server)
        if konflikt:
            stopp("Endret både i GitHub og direkte på one.com. Ingenting er endret:\n" + "\n".join(konflikt))
        slettes = [f for f, d in [*opp.items(), *ned.items()] if d is None]
        if len(slettes) > MAKS_SLETTINGER:
            stopp("%d filer ville blitt slettet. Stopper for sikkerhets skyld." % len(slettes))

        commit_til_main(ned)
        if opp:
            server.oppdater(opp)
        resultat = {**main_filer, **ned}
        oppdater_live({f: d for f, d in resultat.items() if d is not None})

    linjer = ["%s: %s" % ("Slettet fra one.com" if d is None else "Lastet opp", f) for f, d in opp.items()]
    linjer += ["%s: %s" % ("Slettet fra main" if d is None else "Hentet fra one.com", f) for f, d in ned.items()]
    rapport(linjer or ["Alt er likt."])


if __name__ == "__main__":
    main()
