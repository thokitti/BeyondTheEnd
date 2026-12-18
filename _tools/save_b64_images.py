"""Save images from CDP write_to_file dumps of base64 strings or {fid,b64} JSON."""
from __future__ import annotations

import base64
import json
import sys
from pathlib import Path


def load_payload(path: Path):
    raw = path.read_text(encoding="utf-8")
    start = raw.find("{")
    if start < 0:
        start = raw.find("\"")
    obj, _ = json.JSONDecoder().raw_decode(raw[start:])
    # CDP Runtime.evaluate wrapper
    if isinstance(obj, dict) and "result" in obj:
        val = obj["result"].get("value")
        if isinstance(val, str):
            # may be raw base64 or JSON string
            try:
                return json.loads(val)
            except json.JSONDecodeError:
                return val
        return val
    return obj


def main() -> int:
    if len(sys.argv) < 4:
        print("Usage: save_b64_images.py <folder> <fid> <cdp_result_file>")
        return 2
    folder = Path(sys.argv[1])
    fid = sys.argv[2]
    payload = load_payload(Path(sys.argv[3]))
    if isinstance(payload, dict) and "b64" in payload:
        b64 = payload["b64"]
        fid = payload.get("fid", fid)
    else:
        b64 = payload
    inv_path = folder / "images.json"
    images = json.loads(inv_path.read_text(encoding="utf-8")) if inv_path.exists() else []
    by = {im["file_id"]: im for im in images}
    im = by.get(fid)
    idx = im["index"] if im else 0
    name = f"image-{idx:02d}-{fid}.webp" if idx else f"{fid}.webp"
    data = base64.b64decode(b64)
    (folder / name).write_bytes(data)
    if im is not None:
        im["downloaded"] = name
        im["filename"] = name
        im["downloaded_bytes"] = len(data)
        inv_path.write_text(json.dumps(images, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"OK {name} ({len(data)} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
