# Art pipeline

Card **art plates** (under chrome/text) land here eventually. See design discussion: layered frame + plate.

## Layout

| Path | Purpose | Git / Cursor |
|------|---------|----------------|
| `art/work/` | Scratch: T2I batches, edits, rejects | **Ignored** |
| `art/raw/` | Optional dump from API runs | **Ignored** |
| `art/approved/` | Chosen plates / frames ready for the demo | **Tracked** — see [`approved/README.md`](approved/README.md) |
| `art/prompts/` | Prompt packs / style lock MD (no secrets) | Track |
| `demo/art-src/` | **Runtime originals** as PNG (frame, plates, keyed icons) | Track with demo |
| `demo/public/art/` | The WebP files the demo loads. Made from `demo/art-src/` with `npm run art` | Track with demo |

Approved art is the source of truth for style. The game **assembles** cards at runtime from layers under `demo/art-src/` + recipe data — do not bake every card variant as a single PNG. Icon chroma-cut helper: `_tools/cut_resource_icons.py`.

**Card face aspect (game-wide):** portrait **3:4** (e.g. 768×1024). DOM, canvas paint, and 3D mesh must match — see [`design/gui.md`](../design/gui.md#face-aspect-game-wide). Frame creation guidance: [`design/frames.md`](../design/frames.md). GPT Image is allowed for frame jobs: one card at a time, text-to-image first, then image edit from an accepted card.

## Manual Sogni flow (intent)

1. Style bake-off T2I → pick one → save as style lock under `art/approved/` or `art/prompts/`
2. Image-edit / variations for Location plates, materials, etc. into `art/work/`
3. Promote keepers to `art/approved/`, copy/cut into `demo/art-src/`, run `npm run art` in `demo/`, wire via card assembler

Scripts + API wiring come later; credentials stay in `secrets/sogni.env`.

## What we have learned about the models

Checked in December 2026.

| Model | Cost | Good for | Weak at |
|-------|------|----------|---------|
| `flux-3-klein` | Unlimited | **Frames and hard surfaces.** Slim shapes, believable materials | Makes rails thicker in edits |
| `krea-2-turbo` | Unlimited | **Portraits and scenes** in our painted style | Frames. Ignores small parts such as the XP ring |
| `qwen-2512-lightning` | Unlimited | Wild ideas, strong glow | Bulky, adds parts nobody asked for |
| `z-turbo` | Unlimited | Clean, quick layouts | Plain |
| `gpt-image-2.6-sunburst` edit, 768×1024 | About 12–37 Sparks each | Careful repaints of an existing picture | Costs Sparks, needs approval |

- **Check which model really ran.** Sogni accepts an unknown model name and quietly uses another one. `qwen-image-edit-2511` ran as Flux. Read `selectedModel` in the finished workflow.
- **At most 10 workflows at a time.** The eleventh is refused with error 409.
- **Portraits: put the expression first.** At the end of the prompt it is ignored, and everyone gets the same blank stare. Leave out words like "grim".
- **Wide portraits:** 1344×720, with empty space above the head or hat.
- **Look for emblems and lookalikes:** no red cross, no flags, no film masks.

## App identity (do not rotate)

Sogni rate-limits / can lock accounts that mint **new app IDs** every call (SDK `appId` daily new-ID cap → `4061`). OpenRouter-style clients have the same class of problem if `X-Title` / referer changes every request.

**Always use one fixed string for this project:**

`beyond-the-end-art-pipe`

- REST: `app_source` / `X-App-Source`
- SDK: stable `appId` + optional `appSource`
- Never generate a new name per Cursor session, prompt, or image
- Other apps on the same account get their **own** fixed name — two stables, not dozens of throwaways

## Billing preference (account policy)

**Prefer Sogni Unlimited (subscription). Avoid Sparks when possible.**

| Prefer | Avoid unless explicitly asked |
|--------|-------------------------------|
| Covered open-weight / Supernet models on the Unlimited plan | Premium Spark vendor models (GPT Image, Seedream, Seedance, etc.) |
| API `billing_mode: "subscription"` so eligible jobs fail instead of silently spending tokens | `billing_mode: "tokens"` or Spark-only paths |
| Qwen Image Edit / Krea / similar plan-covered edit models for consistency batches | Paying Spark for “faster queue” on covered models |

If a job **cannot** run on Unlimited, **stop and ask** before spending Sparks — don’t auto-fallback.

Before any Premium Spark job, give a cost estimate first: model, run count, Spark per run, total, and balance if known. Wait for explicit approval. Do not start the job on the estimate alone.

Refs: [Unlimited plans](https://docs.sogni.ai/pricing/unlimited-plan-details/), [Billing](https://docs.sogni.ai/sogni-intelligence/billing-and-cost-control/).
