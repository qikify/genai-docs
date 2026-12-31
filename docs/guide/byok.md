# Bring Your Own Keys

ImagenHub supports BYOK (Bring Your Own Keys): store your own provider API keys, and the provider bills you directly for the runs made on them.

## How BYOK works

1. You store a provider key in the dashboard, where it is encrypted
2. When you submit a generation request, ImagenHub checks for your key first
3. If found, your key is used for the provider call
4. If not, ImagenHub's system key is used and credits are deducted

## Benefits

- **Direct pricing** from the provider (often cheaper at volume)
- **Higher rate limits** from your own provider account
- **Fallback** to ImagenHub keys if your key fails or isn't configured

## What a run costs

A run on your own key costs none of the model's credits, since the provider bills you for it. ImagenHub may charge a small BYOK fee in credits for each run that succeeds. A failed run owes no fee.

The fee can be less than one credit. It adds up from run to run, and credits are taken one whole credit at a time. **Usage & billing** in the dashboard shows your fee and what it has come to.

When your key fails and the run goes through ImagenHub's key instead, it is charged the model's normal credits.

## Storing a provider key

An owner or admin stores provider keys in the [dashboard](https://imagenhub.ai), under **Provider Keys**. The API does not manage them.

One key per organization per provider. Storing a new key for the same provider replaces the previous one.

Stored keys are shown **masked**, such as `sk-proj-...abc`, and never in full. Removing a key stops new generations from using it.

## Security

- All provider keys are **AES-256 encrypted** at rest
- Keys are decrypted only at request time for the provider call
- Full keys are never returned via the API
- Each key belongs to one organization and one provider
