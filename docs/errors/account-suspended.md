# Account suspended

`https://docs.imagenhub.ai/errors/account-suspended` · HTTP `403`

ImagenHub has suspended the account, so it cannot start new runs. No task was created and nothing was charged.

## Example

```json
{
  "type": "https://docs.imagenhub.ai/errors/account-suspended",
  "title": "Account suspended",
  "status": 403,
  "detail": "Rejected by ImagenHub. Contact support@imagenhub.ai."
}
```

## What to do

Do not retry the request; every run fails the same way until the suspension is lifted. Email [support@imagenhub.ai](mailto:support@imagenhub.ai) from the address you sign in with.

You can still sign in, and your earlier tasks stay readable.

## Where it occurs

- `POST /process`
- `POST /batch/design/clone`
- `POST /batch/design/redesign`

A workflow run of a suspended account starts, then fails at its first step with the same message.

A task that was still waiting or running when the account was suspended fails with the same message in `error.message`, and `resource_exhausted` in `error.type`. It returns no image, and its credits go back to the account.
