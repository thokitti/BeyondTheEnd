"""
Helper notes / post-process for ChatGPT share image downloads.

IMPORTANT: Never trigger browser <a download> / Save As dialogs.
Collect signed files.oaiusercontent.com URLs from the page (CDP),
then download them with Python urllib into Old/<folder>/.
"""
from __future__ import annotations

import json
import re
import sys
import urllib.request
from pathlib import Path


UA = {"User-Agent": "Mozilla/5.0", "Referer": "https://chatgpt.com/"}


def download_url_map(folder: Path, urls: dict[str, str]) -> tuple[int, list[str]]:
    """urls: {file_id: signed_url}. Matches images.json indexes when present."""
    inv_path = folder / "images.json"
    images = json.loads(inv_path.read_text(encoding="utf-8")) if inv_path.exists() else []
    by_fid = {im["file_id"]: im for im in images}

    got = 0
    missing: list[str] = []
    for fid, url in urls.items():
        im = by_fid.get(fid)
        idx = im["index"] if im else got + 1
        fname = f"image-{idx:02d}-{fid}.webp"
        dest = folder / fname
        if dest.exists() and dest.stat().st_size > 1000:
            if im is not None:
                im["filename"] = fname
                im["downloaded"] = fname
            got += 1
            continue
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = resp.read()
                ctype = resp.headers.get("Content-Type")
            dest.write_bytes(data)
            if im is not None:
                im["filename"] = fname
                im["downloaded"] = fname
                im["content_type"] = ctype
                im["downloaded_bytes"] = len(data)
            print(f"OK {fname} ({len(data)} bytes)")
            got += 1
        except Exception as e:
            print(f"FAIL {fid}: {e}")
            missing.append(fid)

    # also report inventory ids not in url map
    for im in images:
        if not im.get("downloaded") and im["file_id"] not in urls:
            missing.append(im["file_id"])

    if images:
        inv_path.write_text(json.dumps(images, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        _fix_md_links(folder, images)

    print(f"Done: {got} downloaded; missing {len(set(missing))}")
    return got, sorted(set(missing))


def _fix_md_links(folder: Path, images: list) -> None:
    for md_path in folder.glob("*.md"):
        md = md_path.read_text(encoding="utf-8")
        for im in images:
            if not im.get("downloaded"):
                continue
            fid = im["file_id"]
            new = im["downloaded"]
            old_png = f"image-{im['index']:02d}-{fid}.png"
            md = md.replace(f"]({old_png})", f"]({new})")
            md = md.replace(f"`{old_png}`", f"`{new}`")
            md = md.replace(f"](image-{im['index']:02d}-{fid}.webp)", f"]({new})")
        # Only flip note lines for files that exist
        lines = []
        for line in md.splitlines():
            if "*Not downloaded automatically" in line or "*Saved as:" in line:
                m = re.search(r"`(image-[^`]+)`", line)
                if m and (folder / m.group(1)).exists():
                    lines.append(f"> *Saved as: `{m.group(1)}`*")
                    continue
            lines.append(line)
        md_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    if len(sys.argv) < 3:
        print("Usage: browser_collect_and_download.py <archive_folder> <urls.json>")
        print("urls.json format: {\"file-XXXX\": \"https://files.oaiusercontent.com/...\", ...}")
        return 2
    folder = Path(sys.argv[1])
    urls = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    download_url_map(folder, urls)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
