#!/usr/bin/env python3
"""Copy the shared layout blocks into every page and apply the site base path.

1) Layout: each page contains marker pairs
       <!-- LAYOUT:head -->   ... <!-- /LAYOUT:head -->
       <!-- LAYOUT:header --> ... <!-- /LAYOUT:header -->
       <!-- LAYOUT:footer --> ... <!-- /LAYOUT:footer -->
   Everything between a pair is replaced by tools/partials/<name>.html.

2) Base path: pages and partials are written with root-relative links ("/kosten").
   SITE_BASE is prefixed to every internal href/src in all pages:
       TEST on GitHub Pages project URL:  SITE_BASE = "/integrativ-med/"
       Production (own domain):           SITE_BASE = "/"
   Re-running is safe: links already carrying a known base are normalised first.

Edit a partial or SITE_BASE, then run:
    python3 tools/sync-layout.py
Plain string handling only (no HTML parser), so attribute casing such as viewBox is preserved.
"""
import pathlib
import re
import sys

SITE_BASE = "/integrativ-med/"  # GO-LIVE: set to "/" (see README)
KNOWN_BASES = ["/integrativ-med/"]  # bases that may already be present in the files

ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTIALS = ROOT / "tools" / "partials"
NAMES = ["head", "header", "footer"]
ATTR = re.compile(r'(\s(?:href|src)=")(/[^"]*)(")')
SRCSET = re.compile(r'(\ssrcset=")([^"]*)(")')


def rebase(html: str) -> str:
    def fix(m):
        url = m.group(2)
        if url.startswith("//"):
            return m.group(0)  # protocol-relative external URL
        for b in KNOWN_BASES:
            if url.startswith(b):
                url = "/" + url[len(b):]
                break
        return m.group(1) + SITE_BASE + url[1:] + m.group(3)
    html = ATTR.sub(fix, html)

    def fix_srcset(m):
        items = []
        for part in m.group(2).split(","):
            bits = part.strip().split(None, 1)
            fake = re.match(ATTR, ' src="' + bits[0] + '"')
            url = fix(fake)[len(' src="'):-1] if fake else bits[0]
            items.append(" ".join([url] + bits[1:]))
        return m.group(1) + ", ".join(items) + m.group(3)
    return SRCSET.sub(fix_srcset, html)


def main() -> int:
    parts = {n: (PARTIALS / f"{n}.html").read_text(encoding="utf-8").strip("\n") for n in NAMES}
    changed = 0
    for page in sorted(ROOT.glob("*.html")):
        src = page.read_text(encoding="utf-8")
        out = src
        for n in NAMES:
            pat = re.compile(r"(<!-- LAYOUT:%s -->)(.*?)(<!-- /LAYOUT:%s -->)" % (n, n), re.S)
            if not pat.search(out):
                print(f"WARN {page.name}: marker LAYOUT:{n} missing")
                continue
            out = pat.sub(lambda m: m.group(1) + "\n" + parts[n] + "\n" + m.group(3), out, count=1)
        out = rebase(out)
        if out != src:
            page.write_text(out, encoding="utf-8")
            changed += 1
            print(f"updated {page.name}")
    print(f"{changed} file(s) updated (SITE_BASE={SITE_BASE})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
