# ImagenHub docs

The source of [docs.imagenhub.ai](https://docs.imagenhub.ai), built with VitePress.

## Commit straight to `main`

Open no pull request. Commit on `main` and push. App Platform builds and publishes the site on each push, so what you push is live a few minutes later.

If a branch or worktree is handy for the edit, push it with `git push origin HEAD:main` and delete it afterwards.

Before pushing:

- Run `yarn docs:build` and read its output. A dead link fails the build.
- Check each claim about the API against the code that is released, on genai-api's `master`, not `dev`.

After pushing, open the changed page on the live site.

## This repository is public

Anyone can read every commit, branch and message. Name no customer, and leave out internal incidents, usage figures and staging details.

## The API reference is generated

`docs/public/openapi.json` comes from genai-api's `openapi.yaml`. Fix the text there, not here. Each genai-api release opens or updates one pull request from `api/openapi-sync` with the new file. That is the one pull request this repository takes: merge it.
