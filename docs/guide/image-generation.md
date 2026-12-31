# Image Generation

The `/process` endpoint is the core of ImagenHub. Submit a prompt, get back generated images.

## Submit a request

```bash
curl -X POST https://api.imagenhub.ai/api/process \
  -H "Authorization: Bearer sk_igh_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model_id": 1,
    "prompt": { "type": "string", "content": "Product photo on white background" }
  }'
```

You must provide exactly one of:
- `model_id` — Direct model selection
- `template_id` — Use a saved template (resolves the model automatically)

These are mutually exclusive. Providing both returns a `422` error.

## Task lifecycle

Every request creates a **task** that moves through these states:

```
created → processing → success
                    └→ error
```

| Status | Meaning |
|--------|---------|
| `created` | Task queued, waiting for processing |
| `processing` | Request sent to AI provider |
| `success` | Images generated, URLs in `output` |
| `error` | Generation failed |

## Polling

Check task status by polling:

```bash
curl https://api.imagenhub.ai/api/tasks/{task_id} \
  -H "Authorization: Bearer sk_igh_YOUR_KEY"
```

Poll every 1-2 seconds until `status` is `success` or `error`.

## Streaming

For real-time updates, use Server-Sent Events:

```bash
curl -N https://api.imagenhub.ai/api/tasks/{task_id}/stream \
  -H "Authorization: Bearer sk_igh_YOUR_KEY"
```

Each change is an event named `task`, whose data is the task as it stands. The stream closes after the task reaches `success` or `error`.

### JavaScript example

This uses the [`eventsource`](https://www.npmjs.com/package/eventsource) package, since the browser's own `EventSource` cannot send an `Authorization` header:

```javascript
import { EventSource } from 'eventsource';

const source = new EventSource('https://api.imagenhub.ai/api/tasks/019d29c6.../stream', {
  fetch: (url, init) =>
    fetch(url, {
      ...init,
      headers: { ...init.headers, Authorization: 'Bearer sk_igh_YOUR_KEY' },
    }),
});

source.addEventListener('task', (event) => {
  const task = JSON.parse(event.data);

  if (task.status === 'success' || task.status === 'error') {
    console.log(task.output, task.error);
    source.close();
  }
});
```

## Output format

On success, the `output` field contains an array of image URLs on our CDN:

```json
{
  "output": [
    "https://cdn.imagenhub.ai/media/out/0199f0c2-8a3e-7c31-9f4d-2b6e1a5c7d90.png"
  ]
}
```

The URLs do not expire, but an API run's images are deleted after **7 days**. `output_expires_at` says when. From then on `output` holds `null` in their place, so download anything you want to keep.

## Showing an input image

Input images come back the way they were stored. An image field such as `image_urls`, in a task's `input` or a template's `default_inputs`, holds a URL where one was sent, and otherwise a storage path, such as the `path` that `POST /images` returns. To show a path, put it after our CDN's address:

```text
u/0199f0c1-7b2e-7a10-8c3d-5e6f7a8b9c0d/in/0199f0c2-8a3e-7c31-9f4d-2b6e1a5c7d90.jpg
→ https://cdn.imagenhub.ai/u/0199f0c1-7b2e-7a10-8c3d-5e6f7a8b9c0d/in/0199f0c2-8a3e-7c31-9f4d-2b6e1a5c7d90.jpg
```

An upload's link works until the upload's `expires_at`. A template keeps its own copy of each image it saves, under a path of its own, and keeps it for good.

## Using templates

Instead of specifying `model_id` and all parameters, you can use a template:

```bash
curl -X POST https://api.imagenhub.ai/api/process \
  -H "Authorization: Bearer sk_igh_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "template_id": "019d29c5-9663-71c4-b698-9cbf898948d4",
    "prompt": { "type": "string", "content": "A product photo" }
  }'
```

The template's `default_inputs` are merged with your request — your values take priority. See [Templates](/guide/templates) for more.

## Error handling

| Status | Error | Action |
|--------|-------|--------|
| `401` | Invalid auth | Check your API key |
| `403` | [Insufficient credits](/errors/insufficient-credits) | Top up or start a plan |
| `403` | Template not accessible | Use your own or a public template |
| `422` | Validation error | Check request body format |
| `429` | [Daily limit reached](/errors/daily-limit-reached) | Wait until `resets_at`, or start a plan |
