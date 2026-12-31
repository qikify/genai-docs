# Rate Limits & Credits

ImagenHub uses two systems depending on your tier: a daily limit for free accounts and credits for paid accounts.

## Free tier

A Free organization may make 20 requests a day to `POST /process`. The count belongs to the organization and starts again at 00:00 UTC. The request after the twentieth is answered with a `429` [`daily-limit-reached`](/errors/daily-limit-reached) problem and saved as a failed task, and nothing is charged. A subscription lifts the limit.

The free credits a new account starts with last 3 days. Start a plan within that time and you keep them. Free credits given before 31 December 2026 do not expire.

## Paid tier (credits)

Paid accounts have no rate limits. Instead, each request deducts credits based on the model-provider cost. A key can also have a credit limit of its own; see [API Key Limits](/guide/api-key-limits).

When the balance cannot cover a run, the request is refused with `403` and an [`insufficient-credits`](/errors/insufficient-credits) problem:

```json
{
  "type": "https://docs.imagenhub.ai/errors/insufficient-credits",
  "title": "Insufficient credits",
  "status": 403,
  "detail": "Your current balance is 3 credits, but this run costs 10.",
  "balance": 3,
  "cost": 10,
  "overage_limit": 0
}
```

## Credit cost

Each model-provider combination has a fixed per-request cost. Check the `cost` field on model providers:

```bash
curl https://api.imagenhub.ai/api/model-providers
```

```json
{
  "data": [
    {
      "provider": { "name": "OpenAI" },
      "ai_model": { "name": "dall-e-3" },
      "cost": "0.040000"
    }
  ]
}
```

## BYOK and credits

A run on [your own provider key](/guide/byok) is billed by the provider and costs none of the model's credits. ImagenHub may charge a small fee in credits for each run that succeeds; see [What a run costs](/guide/byok#what-a-run-costs).

## Checking your balance

Your organization's balance is on the dashboard, where every member can see it. An API key can't read it over REST: the credit figures in [`/ping`](/guide/api-key-limits#checking-a-key) are that key's own limit.

To act on it from your own system, don't poll. Set a warning level and have us [call your server when the balance falls below it](/guide/webhooks#know-before-your-credits-run-out).
