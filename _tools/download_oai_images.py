"""Download signed oaiusercontent URLs into an archive folder, matching images.json."""
from __future__ import annotations

import json
import re
import sys
import urllib.request
from pathlib import Path


def main() -> int:
    if len(sys.argv) < 3:
        print("Usage: download_oai_images.py <archive_folder> <urls.json>")
        return 2
    folder = Path(sys.argv[1])
    urls = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    inv_path = folder / "images.json"
    images = json.loads(inv_path.read_text(encoding="utf-8")) if inv_path.exists() else []

    ua = {"User-Agent": "Mozilla/5.0", "Referer": "https://chatgpt.com/"}
    got = 0
    for im in images:
        fid = im.get("file_id")
        url = urls.get(fid)
        if not url:
            continue
        fname = f"image-{im['index']:02d}-{fid}.webp"
        dest = folder / fname
        if dest.exists() and dest.stat().st_size > 1000:
            im["filename"] = fname
            im["downloaded"] = fname
            got += 1
            continue
        req = urllib.request.Request(url, headers=ua)
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
            ctype = r.headers.get("Content-Type")
        dest.write_bytes(data)
        im["filename"] = fname
        im["downloaded"] = fname
        im["content_type"] = ctype
        im["downloaded_bytes"] = len(data)
        got += 1
        print(f"OK {fname} ({len(data)} bytes)")

    inv_path.write_text(json.dumps(images, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    md_files = list(folder.glob("*.md"))
    for md_path in md_files:
        md = md_path.read_text(encoding="utf-8")
        for im in images:
            if not im.get("downloaded"):
                continue
            fid = im["file_id"]
            new = im["downloaded"]
            md = re.sub(rf"image-\d+-file-service\.(png|webp)", new, md)
            md = md.replace(f"image-{im['index']:02d}-{fid}.png", new)
            md = md.replace(f"]({im.get('filename', new)}.png)", f"]({new})")
            # fix placeholder note when file exists
            md = md.replace(
                "*Not downloaded automatically (ChatGPT signed URL required). Expected local file:",
                "*Saved as:" if (folder / new).exists() else "*Not downloaded automatically (ChatGPT signed URL required). Expected local file:",
            )
        # per-image: if downloaded, mark saved
        for im in images:
            if im.get("downloaded") and (folder / im["downloaded"]).exists():
                old = f"image-{im['index']:02d}-{im['file_id']}.png"
                new = im["downloaded"]
                md = md.replace(f"]({old})", f"]({new})")
                md = md.replace(f"`{old}`", f"`{new}`")
        md_path.write_text(md, encoding="utf-8")

    missing = [im["file_id"] for im in images if not im.get("downloaded")]
    print(f"Downloaded/kept {got}/{len(images)}; missing {len(missing)}")
    for m in missing:
        print(f"  missing {m}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
