import unittest

import synk


class Planlegg(unittest.TestCase):
    def test_alle_kombinasjoner(self):
        g, a, b = b"gammel", b"ny a", b"ny b"
        for navn, m, l, s, forventet in [
            ("likt", g, g, g, ({}, {}, [])),
            ("endret i main", a, g, g, ({"f": a}, {}, [])),
            ("endret på server", g, g, a, ({}, {"f": a}, [])),
            ("samme endring begge steder", a, g, a, ({}, {}, [])),
            ("ulik endring", a, g, b, ({}, {}, ["f"])),
            ("ny i main", a, None, None, ({"f": a}, {}, [])),
            ("ny i main, finnes annerledes på server", a, None, b, ({}, {}, ["f"])),
            ("slettet i main", None, g, g, ({"f": None}, {}, [])),
            ("slettet på server", g, g, None, ({}, {"f": None}, [])),
            ("slettet i main, endret på server", None, g, a, ({}, {}, ["f"])),
        ]:
            with self.subTest(navn):
                filer = [{} if x is None else {"f": x} for x in (m, l, s)]
                self.assertEqual(synk.planlegg(*filer), forventet)

    def test_private_filer_er_aldri_med(self):
        for fil in ("CLAUDE.md", ".env", ".claude/settings.json", "scripts/synk.py", "bilder/.env",
                    "finance.html", "beholdning.csv", "market-data.php", "predictions/index.html"):
            self.assertFalse(synk.er_nettside(fil), fil)
        for fil in ("index.html", "send-mail.php", "sitemap.xml", "bilder/meg.jpg"):
            self.assertTrue(synk.er_nettside(fil), fil)


if __name__ == "__main__":
    unittest.main()
