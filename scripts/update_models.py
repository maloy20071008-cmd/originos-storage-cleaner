#!/usr/bin/env python3
"""Build module/models.db from the vivo/iQOO OTA catalog at vivoota.vercel.app.

Usage:
    python3 scripts/update_models.py [catalog.json]

Without an argument it downloads https://vivoota.vercel.app/catalog.json.
The generated pipe-delimited database is bundled inside the module so device
detection works completely offline.
"""
import json
import os
import sys
import urllib.request
from datetime import datetime, timezone

CATALOG_URL = "https://vivoota.vercel.app/catalog.json"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "module", "models.db")


def clean(value):
    text = "" if value is None else str(value)
    text = " ".join(text.replace("\t", " ").replace("\r", " ").replace("\n", " ").split())
    return text.replace("|", "/")


def main():
    if len(sys.argv) > 1:
        with open(sys.argv[1], "r", encoding="utf-8") as f:
            data = json.load(f)
    else:
        req = urllib.request.Request(CATALOG_URL, headers={"User-Agent": "originos-storage-cleaner-model-builder"})
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.load(r)

    devices = data.get("devices") or []
    rows = []
    seen = set()
    for d in devices:
        brand = clean(d.get("brand"))
        if brand not in ("vivo", "iQOO"):
            continue
        region = clean(d.get("region"))
        label = clean(d.get("label"))
        public = clean(d.get("publicModel"))
        codes = ",".join(clean(c) for c in (d.get("codenames") or []) if clean(c))
        info = d.get("info") or {}
        launch = clean(info.get("launch"))
        chip = clean(info.get("chip"))
        latest = clean(d.get("latestVersion"))
        did = clean(d.get("id"))
        if not (label or public or codes):
            continue
        key = (region, label, public, codes, did)
        if key in seen:
            continue
        seen.add(key)
        rows.append((0 if brand == "iQOO" else 1, region, label.lower(), public, did,
                     (region, brand, label, public, codes, launch, chip, latest, did)))

    rows.sort(key=lambda r: r[:5])
    generated = clean(data.get("generated_at"))
    fetched = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    brand_count = {"vivo": 0, "iQOO": 0}
    region_count = {"india": 0, "china": 0, "global": 0}
    for r in rows:
        _, _, _, _, _, row = r
        brand_count[row[1]] = brand_count.get(row[1], 0) + 1
        region_count[row[0]] = region_count.get(row[0], 0) + 1

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write("# Source: https://vivoota.vercel.app/catalog.json\n")
        f.write("# Catalog generated_at: %s\n" % (generated or "unknown"))
        f.write("# Fetched: %s\n" % fetched)
        f.write("# Format: region|brand|label|public_model|codenames|launch|chip|latest_version|id\n")
        f.write("# Devices: %d (iQOO: %d, vivo: %d)\n" % (
            len(rows), brand_count.get("iQOO", 0), brand_count.get("vivo", 0)))
        for r in rows:
            f.write("|".join(r[5]) + "\n")

    print("Wrote %s" % OUT)
    print("devices=%d iQOO=%d vivo=%d regions=%s generated_at=%s fetched=%s" % (
        len(rows), brand_count.get("iQOO", 0), brand_count.get("vivo", 0),
        region_count, generated or "unknown", fetched))
    print("size=%d bytes" % os.path.getsize(OUT))


if __name__ == "__main__":
    main()
