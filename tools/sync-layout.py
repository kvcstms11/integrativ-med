#!/usr/bin/env python3
"""Copy the shared layout blocks into every page (no build step needed to serve the site).

Each page contains marker pairs:
    <!-- LAYOUT:head -->   ... <!-- /LAYOUT:head -->
    <!-- LAYOUT:header --> ... <!-- /LAYOUT:header -->
    <!-- LAYOUT:footer --> ... <!-- /LAYOUT:footer -->
Everything between a pair is replaced by tools/partials/<name>.html.
Edit the partial (menu item, logo, footer, cache-busting version), then run:
    python3 tools/sync-layout.py
Plain string handling only (no HTML parser), so attribute casing such as viewBox is preserved.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTIALS = ROOT / "tools" / "partials"
NAMES = ["head", "header", "footer"]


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
        if out != src:
            page.write_text(out, encoding="utf-8")
            changed += 1
            print(f"updated {page.name}")
    print(f"{changed} file(s) updated")
    return 0


if __name__ == "__main__":
    sys.exit(main())
