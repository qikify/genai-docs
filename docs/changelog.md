# Changelog

All notable changes to the ImagenHub API.

## Unreleased

The free credits a new account starts with now last 3 days, unless it starts a plan first. Free credits given before 31 December 2026 do not expire.

[Workflows](/guide/workflows) are in the API reference. Start a saved workflow with [`POST /workflows/{workflow}/runs`](/api/startRun) and read the result with [`GET /runs/{run}`](/api/getRun), or have it posted to your `webhook_url`.

The Free plan's per-minute limit is removed, and with it the `rate_limit_exceeded` error and the `X-RateLimit-Limit-Minute` and `X-RateLimit-Remaining-Minute` headers. The daily limit on `POST /process` is unchanged.

Signing in from a server is removed as of 21 December 2026. `POST /auth/login` accepts calls only from the dashboard and answers any other with `403`, `POST /auth/refresh` is gone, and the JWTs they issued no longer work. Use an [API key](/guide/authentication). To follow your credit balance, use the [`credits.low` alert](/guide/webhooks#know-before-your-credits-run-out).

Overage is removed as of 17 December 2026: an account can no longer spend past its credits. A run the balance cannot cover is refused with a `403` [`insufficient-credits`](/errors/insufficient-credits) problem, whose `overage_limit` is now always `0`.

A task has one shape everywhere, and the keys, routes and stream messages it replaced are removed as of 30 November 2026, ahead of the 18 January 2027 date announced before. Webhooks no longer send `data.task_id`, `data.url` or `data.template_id`, and a stream handler has to listen for the `task` event. `GET /tasks/{id}` adds `steps`. See [Tasks API changes](/guide/tasks-api-changes).

Removed the live/test API key distinction. There is now one kind of key, prefixed `sk_igh_`.

A `sk_test_` key never behaved differently from a `sk_live_` one — both generated real images and deducted real credits — so the documentation describing test keys as free was wrong. Keys already issued under either prefix continue to work unchanged; the `type` field is gone from the key resource and from the `/ping` response.

A Free organization is now limited to 20 requests a day to `POST /process`, counted per organization and reset at 00:00 UTC. The request after the twentieth is answered with a `429` [`daily-limit-reached`](/errors/daily-limit-reached) problem and saved as a failed task.

This replaces the earlier limit of 50 requests a day, which counted every authenticated request including reads. The `X-RateLimit-Limit-Day` and `X-RateLimit-Remaining-Day` response headers are gone with it.

## v1.0.0

Initial public release.

- Image generation via `/process` endpoint
- Multi-provider routing (OpenAI, Fal.ai, Replicate)
- API key and JWT authentication
- Real-time task streaming via SSE
- Template system (public and private)
- BYOK (Bring Your Own Keys) support
- Analytics: request history, usage aggregation, performance metrics
- Credit-based billing for paid tier
- Rate limiting for free tier
