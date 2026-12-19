# Secrets (local only)

Real credentials live **only** on your machine. This folder is gitignored except this README and `*.example` files.

## Sogni

1. Copy `sogni.env.example` → `sogni.env`
2. Fill in values from your Sogni account
3. Never paste keys into chat, commits, or design docs

When we wire an art script, it will load `secrets/sogni.env` (or process env) — not a committed file.

## Billing (this project)

- **Default:** use **Sogni Unlimited** (`billing_mode=subscription` on eligible models).
- **Sparks:** avoid; only if the user explicitly okays a vendor/Spark-only model.
- Details: [`art/README.md`](../art/README.md#billing-preference-account-policy).

## Rules

- No API keys in `design/`, `demo/`, or agent transcripts on purpose
- Rotate a key if it ever lands in git history
