#!/usr/bin/env python3
"""Engangsjobb: flytt finance og predictions ut av nettsiden på one.com.

Filene beholdes. De havner i en mappe utenfor nettsiden, så ingen kan åpne
dem på nettet. Kjøres av .github/workflows/rydd.yml. Trygg å kjøre flere ganger.
"""
import re
import tempfile
from pathlib import Path

import synk

FLYTTES = ["finance.html", "market-data.php", "beholdning.csv", ".market-data-cache.json", "predictions"]
ARKIV = "fjernet-fra-nettsiden"


def les(mappe):
    return {f.relative_to(mappe).as_posix(): f.read_bytes() for f in mappe.rglob("*") if f.is_file()}


def main():
    with tempfile.TemporaryDirectory() as tmp:
        server = synk.Server(tmp)
        ut, _ = server.kjor(["pwd"])
        arkiv = re.search(r"Remote working directory: (.+)", ut).group(1).strip().rstrip("/") + "/" + ARKIV
        if arkiv.startswith(server.rot + "/"):
            synk.stopp("arkivmappen ville havnet på nettsiden. Ingenting er flyttet.")
        server.kjor(["-mkdir " + synk.sitat(arkiv), "ls " + synk.sitat(arkiv)])

        for navn in FLYTTES:
            _, feil = server.kjor(["-ls " + synk.sitat(server.sti(navn))])
            if "not found" in feil:
                print("Allerede borte: " + navn)
                continue
            # one.com tillater ikke rename ut av nettmappen. Kopier, kontroller, og slett til slutt.
            original, kopi = (Path(tempfile.mkdtemp(dir=tmp)) for _ in range(2))
            server.kjor(["get -R %s %s" % (synk.sitat(server.sti(navn)), synk.sitat(original))])
            server.kjor(["put -R %s %s" % (synk.sitat(original / navn), synk.sitat(arkiv + "/")),
                         "get -R %s %s" % (synk.sitat(arkiv + "/" + navn), synk.sitat(kopi))])
            filer = les(original)
            if not filer or les(kopi) != filer:
                synk.stopp("kopien av %s ble ikke lik. Originalen er ikke rørt." % navn)
            mapper = sorted((m.relative_to(original).as_posix() for m in original.rglob("*") if m.is_dir()),
                            reverse=True)
            server.kjor(["rm " + synk.sitat(server.sti(f)) for f in filer]
                        + ["rmdir " + synk.sitat(server.sti(m)) for m in mapper])
            _, feil = server.kjor(["-ls " + synk.sitat(server.sti(navn))])
            if "not found" not in feil:
                synk.stopp(navn + " ligger fortsatt på nettsiden.")
            print("Flyttet ut av nettsiden: %s (%d filer)" % (navn, len(filer)))


if __name__ == "__main__":
    main()
