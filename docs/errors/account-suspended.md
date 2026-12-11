# Account suspended

`https://docs.imagenhub.ai/errors/account-suspended` · HTTP `403`

ImagenHub has suspended the account, so it cannot start new runs. No task was created and nothing was charged.

## Example

```json
{
  "type": "https://docs.imagenhub.ai/errors/account-suspended",
  "title": "Account suspended",
  "status": 403,
  "detail": "This account is suspended. Contact support@imagenhub.ai to use it again."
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
