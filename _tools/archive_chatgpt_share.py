"""Archive a ChatGPT share page JSON into Old/<folder>/<name>.md (+ images)."""
from __future__ import annotations

import json
import re
import sys
import urllib.request
from pathlib import Path


def slugify(name: str) -> str:
    name = name.strip().lower()
    name = re.sub(r"[^\w\s-]", "", name, flags=re.UNICODE)
    name = re.sub(r"[-\s]+", "-", name).strip("-")
    return name or "chatgpt-chat"


def file_id_from_pointer(pointer: str) -> str:
    # Prefer file-service://file-XXXX over matching the "file-service" prefix itself.
    m = re.search(r"file-service://(file-[A-Za-z0-9]+)", pointer or "")
    if m:
        return m.group(1)
    m = re.search(r"(file-[A-Za-z0-9]{8,})", pointer or "")
    return m.group(1) if m else "file-unknown"


def part_to_text(part, img_state: dict | None = None) -> str:
    if part is None:
        return ""
    if isinstance(part, str):
        return part
    if isinstance(part, dict):
        ct = part.get("content_type") or part.get("type")
        if ct == "image_asset_pointer":
            img_state = img_state if img_state is not None else {"n": 0, "images": []}
            img_state["n"] += 1
            n = img_state["n"]
            ap = part.get("asset_pointer") or ""
            fid = file_id_from_pointer(ap)
            fname = f"image-{n:02d}-{fid}.png"
            dalle = ((part.get("metadata") or {}).get("dalle") or {})
            meta = {
                "index": n,
                "file_id": fid,
                "filename": fname,
                "width": part.get("width"),
                "height": part.get("height"),
                "size_bytes": part.get("size_bytes"),
                "prompt": dalle.get("prompt") or "",
                "gen_id": dalle.get("gen_id"),
                "seed": dalle.get("seed"),
                "asset_pointer": ap,
            }
            img_state["images"].append(meta)
            lines = [
                f"![Image {n}]({fname})",
                "",
                f"> **Image {n}** — `{fid}` ({part.get('width')}x{part.get('height')}, {part.get('size_bytes')} bytes)",
                ">",
                f"> *Not downloaded automatically (ChatGPT signed URL required). Expected local file: `{fname}`*",
            ]
            if meta["prompt"]:
                lines += [">", f"> Prompt: {meta['prompt']}"]
            return "\n".join(lines)
        if ct in ("audio_asset_pointer", "video_asset_pointer"):
            return f"[{ct}: {part.get('asset_pointer') or part.get('url') or 'unknown'}]"
        if "text" in part:
            return str(part["text"])
        if "parts" in part and isinstance(part["parts"], list):
            return "\n".join(part_to_text(p, img_state) for p in part["parts"])
        return json.dumps(part, ensure_ascii=False)
    return str(part)


def is_image_http_url(url: str) -> bool:
    u = (url or "").lower()
    if not u.startswith("http"):
        return False
    if "oaiusercontent.com" in u or "oaistatic.com" in u:
        return True
    if any(ext in u.split("?", 1)[0] for ext in (".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg")):
        return True
    return False


def collect_image_urls(obj, found: set[str], depth: int = 0) -> None:
    # Only collect real image assets — never citation/webpage URLs (those hang downloads).
    if depth > 40:
        return
    if isinstance(obj, dict):
        ct = obj.get("content_type") or obj.get("type")
        if ct == "image_asset_pointer" and isinstance(obj.get("asset_pointer"), str):
            found.add(obj["asset_pointer"])
        for k, v in obj.items():
            if k in ("download_url", "image_url") and isinstance(v, str) and is_image_http_url(v):
                found.add(v)
            elif k == "url" and isinstance(v, str) and is_image_http_url(v):
                found.add(v)
            elif k == "asset_pointer" and isinstance(v, str):
                found.add(v)
            elif k in ("parts", "content", "metadata", "dalle", "message", "linear_conversation"):
                collect_image_urls(v, found, depth + 1)
            elif isinstance(v, (dict, list)) and k not in ("mapping", "content_references", "citations"):
                collect_image_urls(v, found, depth + 1)
    elif isinstance(obj, list):
        for item in obj:
            collect_image_urls(item, found, depth + 1)


def download(url: str, dest: Path) -> bool:
    if not url.startswith("http"):
        return False
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (compatible; BeyondTheEnd-archive/1.0)"},
        )
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = resp.read()
            ctype = (resp.headers.get("Content-Type") or "").split(";")[0].strip()
        if not dest.suffix:
            ext = {
                "image/png": ".png",
                "image/jpeg": ".jpg",
                "image/gif": ".gif",
                "image/webp": ".webp",
            }.get(ctype, ".bin")
            dest = dest.with_suffix(ext)
        dest.write_bytes(data)
        print(f"Downloaded: {dest.name} ({len(data)} bytes)")
        return True
    except Exception as e:
        print(f"Failed download {url[:120]}: {e}")
        return False


def conversation_to_markdown(data: dict) -> tuple[str, str, list]:
    title = data.get("title") or "Untitled ChatGPT Chat"
    share_id = data.get("conversation_id") or "unknown"
    share_url = (
        f"https://chatgpt.com/share/{share_id}"
        if share_id != "unknown"
        else "ChatGPT shared conversation"
    )
    lines = [
        f"# {title}",
        "",
        f"- Source: {share_url}",
        f"- Conversation ID: `{share_id}`",
        f"- Model: `{data.get('default_model_slug') or 'unknown'}`",
        "",
        "---",
        "",
    ]

    linear = data.get("linear_conversation") or []
    # Prefer linear; fall back to mapping walk if needed
    nodes = linear
    if not nodes and isinstance(data.get("mapping"), dict):
        # BFS from root-ish
        mapping = data["mapping"]
        roots = [k for k, v in mapping.items() if not v.get("parent")]
        order = []
        stack = roots[:]
        seen = set()
        while stack:
            nid = stack.pop(0)
            if nid in seen:
                continue
            seen.add(nid)
            order.append(mapping[nid])
            stack.extend(mapping[nid].get("children") or [])
        nodes = order

    img_state: dict = {"n": 0, "images": []}
    for node in nodes:
        msg = (node or {}).get("message") or {}
        author = (msg.get("author") or {}).get("role") or "unknown"
        if author == "system":
            continue
        meta = msg.get("metadata") or {}
        if meta.get("is_visually_hidden_from_conversation"):
            continue
        content = msg.get("content") or {}
        ct = content.get("content_type")
        if ct in ("model_editable_context",):
            continue

        parts = content.get("parts")
        if parts is None and content.get("model_set_context") is not None:
            continue
        if not parts:
            continue

        body = "\n\n".join(part_to_text(p, img_state) for p in parts).strip()
        if not body:
            continue

        role_label = {"user": "User", "assistant": "Assistant", "tool": "Tool"}.get(
            author, author.title()
        )
        lines.append(f"## {role_label}")
        lines.append("")
        lines.append(body)
        lines.append("")
        lines.append("---")
        lines.append("")

    images = img_state["images"]
    if images:
        lines.append("## Image inventory")
        lines.append("")
        for im in images:
            lines.append(
                f"- `{im['filename']}` — `{im['file_id']}` — {im['width']}x{im['height']}"
            )
        lines.append("")

    return title, "\n".join(lines).rstrip() + "\n", images


def main() -> int:
    if len(sys.argv) < 3:
        print("Usage: archive_chatgpt_share.py <json_path> <old_root> [folder_name]")
        return 2
    json_path = Path(sys.argv[1])
    old_root = Path(sys.argv[2])
    folder_override = sys.argv[3] if len(sys.argv) > 3 else None

    raw = json_path.read_text(encoding="utf-8")
    # WebFetch sometimes wraps JSON with a markdown header line.
    start = raw.find("{")
    if start < 0:
        raise SystemExit(f"No JSON object found in {json_path}")
    data = json.loads(raw[start:])
    title, md, images = conversation_to_markdown(data)
    folder_name = folder_override or slugify(title)
    out_dir = old_root / folder_name
    out_dir.mkdir(parents=True, exist_ok=True)
    md_path = out_dir / f"{folder_name}.md"
    md_path.write_text(md, encoding="utf-8")
    print(f"Wrote {md_path}")

    if images:
        inv_path = out_dir / "images.json"
        inv_path.write_text(
            json.dumps(images, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
        print(f"Wrote {inv_path} ({len(images)} images referenced)")

    urls: set[str] = set()
    collect_image_urls(data.get("linear_conversation") or data, urls)
    http_urls = sorted(u for u in urls if is_image_http_url(u))
    non_http = sorted(u for u in urls if not u.startswith("http"))
    if non_http:
        print("Non-HTTP asset pointers (need signed ChatGPT URL / browser session):")
        for u in non_http:
            print(f"  {u}")
    # Only auto-download OpenAI-hosted assets. Citation/webpage URLs are never fetched.
    oai_urls = [u for u in http_urls if "oaiusercontent.com" in u.lower() or "oaistatic.com" in u.lower()]
    if not oai_urls:
        print("No OpenAI-hosted image URLs in payload (browser session needed for file-service assets).")
    else:
        for i, url in enumerate(oai_urls, 1):
            base = url.split("?")[0].rstrip("/").split("/")[-1] or f"image-{i}"
            base = re.sub(r"[^\w.\-]+", "_", base)[:80]
            if "." not in base:
                base = f"image-{i}-{base}"
            dest = out_dir / base
            if dest.exists():
                dest = out_dir / f"{dest.stem}-{i}{dest.suffix}"
            download(url, dest)

    print(f"Done: {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
