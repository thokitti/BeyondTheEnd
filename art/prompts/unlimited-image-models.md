# Sogni Unlimited — image models (cheat sheet)

Prefer these for BTE art. **Avoid** GPT Image / Seedream / Seedance / HappyWan / Wan 3 (Spark only).

Workflow aliases often differ from catalog ids — confirm with `GET /v1/model-catalog?mediaType=image` or docs.

## Strong T2I candidates (plan-covered)

| Catalog / family | Notes |
|------------------|--------|
| **Krea 2 Turbo** (`krea2_turbo_fp8_scaled` / workflow `krea-2-turbo`) | Fast; used in frame bake-off |
| **Qwen Image 2512** (+ Lightning) | Good general T2I |
| **Z-Image / Z-Image Turbo** | Fast alternatives |
| **Chroma Flash / Detail** | Often Relaxed-network |
| **FLUX 3 Image Klein** | Covered open-weight |
| **FLUX.1 Schnell** / related FLUX open | Covered |
| Dark Beast Krea / Z variants | Spicier / uncensored tags — same plan family |

## Edit / consistency (later)

| Family | Use |
|--------|-----|
| **Qwen Image Edit 2511** (+ Lightning) | Style lock / variations |
| **Krea 2 General / Identity Edit V2** | Ref-image edits |

## Do not use for default BTE pipe

GPT Image 2 / 2.5, Seedream 5.x, Seedance, HappyWan, Wan 3 — **Premium Spark only**.
