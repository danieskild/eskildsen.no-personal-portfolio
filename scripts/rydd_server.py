#!/usr/bin/env python3
"""Engangsjobb: flytt finance og predictions ut av nettsiden på one.com.

Filene slettes ikke. De havner i en mappe utenfor nettsiden, så ingen kan åpne
dem på nettet. Kjøres av .github/workflows/rydd.yml. Trygg å kjøre flere ganger.
"""
import re
import tempfile

import synk

FLYTTES = ["finance.html", "market-data.php", "beholdning.csv", ".market-data-cache.json", "predictions"]
ARKIV = "fjernet-fra-nettsiden"


def main():
    with tempfile.TemporaryDirectory() as tmp:
        server = synk.Server(tmp)
        ut, _ = server.kjor(["pwd"])
        arkiv = re.search(r"Remote working directory: (.+)", ut).group(1).strip().rstrip("/") + "/" + ARKIV
        if arkiv.startswith(server.rot + "/"):
            synk.stopp("arkivmappen ville havnet på nettsiden. Ingenting er flyttet.")
        server.kjor(["-mkdir " + synk.sitat(arkiv), "ls " + synk.sitat(arkiv)])
        for navn in FLYTTES:
            fra = synk.sitat(server.sti(navn))
            server.kjor(["-rename %s %s" % (fra, synk.sitat(arkiv + "/" + navn))])
            _, feil = server.kjor(["-ls " + fra])
            if "not found" not in feil:
                synk.stopp(navn + " ligger fortsatt på nettsiden.")
            print("Borte fra nettsiden: " + navn)


if __name__ == "__main__":
    main()
