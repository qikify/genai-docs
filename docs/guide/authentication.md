# Authentication

Call the API with an API key. It is the only way to sign in from a server, a script or any other program.

## API keys

Send your key as a Bearer token:

```bash
curl https://api.imagenhub.ai/api/ping \
  -H "Authorization: Bearer sk_igh_YOUR_KEY"
```

API keys are prefixed `sk_igh_`. Generations made with a key spend your organization's credits.

Create and manage keys in the [dashboard](https://imagenhub.ai) under **API Keys**. A key can have its own [credit limit](/guide/api-key-limits).

### What a key can reach

`/ping`, `/process`, `/tasks`, `/images`, `/templates`, `/categories`, `/batch/design`, `/providers` and `/analytics`. Each page of the [API Reference](/api/) says what its endpoint accepts.

### What only the dashboard can do

Creating API keys, storing provider keys, reading the credit balance and its transactions, billing and members. These need a person signed in to the dashboard in a browser, and answer an API key with `401`.

To know when credits run low, have us [call your server](/guide/webhooks#know-before-your-credits-run-out) instead of reading the balance.

## Signing in from a server was removed

Until 21 December 2026, `POST /auth/login` returned a JWT that a script could send as a Bearer token. The dashboard now signs in with a browser session, so:

- `POST /auth/login` accepts calls only from the dashboard, and answers any other with `403` and `Origin mismatch.`
- `POST /auth/refresh` is gone, and JWTs issued before no longer work.

Use an API key instead.

## MCP

AI clients such as Claude sign in to the [MCP server](/mcp/connecting) through the browser, or with a personal API key.

## Error responses

| Status | Meaning |
|--------|---------|
| `401`  | Missing or invalid authentication credentials |
| `403`  | [Insufficient credits](/errors/insufficient-credits) — top up or start a plan; or [key limit reached](/errors/key-limit-reached) — the key has spent its [credit limit](/guide/api-key-limits) for the period |
| `429`  | Rate limited (free tier): check `Retry-After`, or see the [daily limit](/errors/daily-limit-reached) on `POST /process` |
