#!/usr/bin/env python3
"""Structural checks for the Model Evals site. Run after a Jekyll build:

    python3 tools/check_site.py [path/to/_site]

- `sources` is the LAST navigation entry (owner's standing rule; see CLAUDE.md)
- every eval card has a stub page and a navigation entry, and its section headings render
- every power's watch list, the AA index composition and the guide pages name evals that exist;
  the AA v5.1 weights add up to 100 and agree with each card's `aa.w`
- every glossary popover id (data-t) and chart type (data-chart) used in content exists
- every reference cited on a card appears on the built Sources page
- no Liquid or template text leaks into the built pages, and every internal link resolves
"""
import glob
import json
import os
import re
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "_site")
errors = []


def err(msg):
    errors.append(msg)


def load(p):
    return yaml.safe_load(open(os.path.join(ROOT, p), encoding="utf-8"))


cfg = load("_config.yml")
nav = [i for i in cfg["navigation"] if i["url"]]
if nav[-1]["url"] != "/sources":
    err(f"the last navigation entry must be /sources (Sources & Further Reading), found {nav[-1]['url']}")

evals = {os.path.basename(f)[:-4]: yaml.safe_load(open(f, encoding="utf-8")) for f in glob.glob(os.path.join(ROOT, "_data/evals/*.yml"))}
nav_urls = {i["url"] for i in nav}
for slug in evals:
    if f"/evals/{slug}" not in nav_urls:
        err(f"eval {slug}: not in the navigation (run tools/gen_nav.py)")
    if not os.path.exists(os.path.join(ROOT, "evals", slug + ".md")):
        err(f"eval {slug}: no stub page evals/{slug}.md (run tools/gen_nav.py)")

for p in load("_data/powers.yml"):
    for w in p.get("watch", []):
        if w["e"] not in evals:
            err(f"powers.yml {p['id']}: watch names unknown eval '{w['e']}'")

aa = load("_data/aa_index.yml")
total = 0
for c in aa["categories"]:
    for slug, w in c["parts"]:
        total += w
        if slug not in evals:
            err(f"aa_index.yml: unknown eval '{slug}'")
        elif (evals[slug].get("aa") or {}).get("w") != w:
            err(f"aa_index.yml: {slug} weight {w} differs from its card's aa.w {(evals[slug].get('aa') or {}).get('w')}")
if total != 100:
    err(f"aa_index.yml: v{aa['current']} weights add up to {total}, not 100")
for slug, e in evals.items():
    if (e.get("aa") or {}).get("w") and not any(slug == s for c in aa["categories"] for s, _ in c["parts"]):
        err(f"eval {slug}: card says it is in the index (aa.w) but aa_index.yml does not list it")

terms = {t["id"] for t in load("_data/glossary.yml")}
figs_js = open(os.path.join(ROOT, "assets/js/ev-figs.js"), encoding="utf-8").read()
charts = set(re.findall(r"k === '([\w-]+)'", figs_js))
content = [f for f in glob.glob(os.path.join(ROOT, "*.md")) + glob.glob(os.path.join(ROOT, "*.html"))
           + glob.glob(os.path.join(ROOT, "_includes/*.html")) + glob.glob(os.path.join(ROOT, "_data/evals/*.yml"))
           if os.path.basename(f) not in ("CLAUDE.md", "PROMPT.md")]
for path in content:
    fn = os.path.relpath(path, ROOT)
    src = re.sub(r"`[^`\n]*`", "", open(path, encoding="utf-8").read())   # ignore markup quoted in inline code
    for t in re.findall(r'data-t="([^"{]+)"', src):
        if t not in terms:
            err(f"{fn}: unknown glossary term '{t}'")
    for c in re.findall(r'data-chart="([^"{]+)"', src):
        if c not in charts:
            err(f"{fn}: unknown chart type '{c}'")
    for s in re.findall(r"site\.data\.evals\['([^']+)'\]", src):
        if s not in evals:
            err(f"{fn}: names unknown eval '{s}'")
    for s in re.findall(r'href="evals/([\w-]+)\.html', src):
        if s not in evals:
            err(f"{fn}: links to unknown eval '{s}'")

if not os.path.isdir(SITE):
    err(f"{SITE} not found: build the site first")
else:
    base = cfg["baseurl"]
    pages = glob.glob(os.path.join(SITE, "*.html")) + glob.glob(os.path.join(SITE, "evals/*.html"))
    for page in pages:
        rel = os.path.relpath(page, SITE)
        doc = open(page, encoding="utf-8").read()
        body = re.sub(r"<script.*?</script>|<pre.*?</pre>|<code.*?</code>", "", doc, flags=re.S)
        for leak in ("{{", "{%", "=&gt;", "Liquid error"):
            if leak in body:
                err(f"{rel}: template text '{leak}' leaked into the page")
        if rel.startswith("evals/") and 'id="evData"' in doc:
            for h in ("overview", "the-dataset", "how-it-is-run", "the-formula", "metrics", "pass-fail-gate", "leaderboard", "takeaways", "references"):
                if f'id="{h}"' not in doc:
                    err(f"{rel}: missing section #{h}")
        for href in re.findall(r'href="([^"#?]+)(?:#[^"]*)?"', doc):
            if href.startswith(("http", "mailto:", "data:")) or not href:
                continue
            p = href[len(base):] if href.startswith(base) else href
            target = os.path.join(SITE, p.lstrip("/")) if p.startswith("/") else os.path.join(os.path.dirname(page), p)
            if p.endswith("/") or p == "":
                target = os.path.join(target, "index.html")
            if not (os.path.exists(target) or os.path.exists(target + ".html")):
                err(f"{rel}: broken link {href}")
    src_page = os.path.join(SITE, "sources.html")
    if os.path.exists(src_page):
        doc = open(src_page, encoding="utf-8").read()
        for slug, e in evals.items():
            for r in e.get("refs") or []:
                if r[1].replace("&", "&amp;") not in doc and r[1] not in doc:
                    err(f"sources.html: missing reference {r[1]} (cited by {slug})")
    for f in ("assets/data/search.json", "assets/data/glossary.json"):
        try:
            json.load(open(os.path.join(SITE, f), encoding="utf-8"))
        except Exception as ex:  # noqa: BLE001
            err(f"{f}: not valid JSON ({ex})")

if errors:
    print("\n".join(errors), file=sys.stderr)
    print(f"{len(errors)} problem(s)", file=sys.stderr)
    sys.exit(1)
print(f"site checks passed: {len(nav)} pages ({len(evals)} eval cards), {len(terms)} glossary terms, "
      f"{len(charts)} chart types; AA v{aa['current']} weights sum to 100; sources is the last page")
