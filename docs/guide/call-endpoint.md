# Call endpoint

**Call endpoint** is a step in [Workflows](./workflows.md) that sends the current image to your own server. Your server does something with it, such as adding your watermark or resizing it, and answers with the finished image. The workflow carries on with that image.

One image goes through the step like this:

1. ImagenHub sends a signed `POST` to your **Endpoint URL**, with a link to the image.
2. Your endpoint downloads the image, works on it, and answers with the new image file.
3. The next step, or **Output**, gets the new image.

## Add the step

1. Under **Tools** in the left panel, click **Call endpoint**.
2. Wire the image into the step's **Image**, and wire the step into the next step or into **Output**.
3. Open the gear, enter your **Endpoint URL** and click **Save**.

The address must start with `https://` and be reachable from the public internet. The step takes no prompt.

## The request we send

```http
POST /finish HTTP/1.1
Host: hooks.example.com
content-type: application/json
webhook-id: <the call's id>
webhook-timestamp: <Unix timestamp>
webhook-signature: v1,<signature>

{
  "image_url": "<a link to download the input image from>",
  "workflow_id": "<the workflow>",
  "run_id": "<the run>",
  "step_id": "<the step>"
}
```

The body is JSON with four fields:

| Field | Contains |
|---|---|
| `image_url` | A public link your endpoint can download the input image from. The image itself is not in the request. |
| `workflow_id` | The workflow that is running |
| `run_id` | This run of the workflow |
| `step_id` | The **Call endpoint** step that is calling, so one endpoint can serve several steps |

Three headers carry the signature:

| Header | Contains |
|---|---|
| `webhook-id` | An id of its own for each call |
| `webhook-timestamp` | When the request was sent, as a Unix timestamp |
| `webhook-signature` | One or more space-separated `v1` signatures, HMAC-SHA256 over `id.timestamp.body` |

## Check the signature

Check it before you do any work, so that only ImagenHub can use your endpoint. The request is signed with your organization's **signing secret**, the one you copy in the portal under **Webhooks**. It is not the secret of an event webhook.

The request follows the Standard Webhooks specification, as our webhooks do. See [Verifying the signature](./webhooks.md#verifying-the-signature) for the libraries and for what happens while you rotate the secret.

## What your endpoint answers

| Part | Must be |
|---|---|
| Status | `200` |
| `Content-Type` | `image/*`, such as `image/png` or `image/jpeg` |
| Body | The bytes of the image file. Not a link, not JSON and not base64 text. |
| Size | At most 20 MB and 100 megapixels |
| Time | The whole answer arrives within 10 seconds of our request, the time to download the image included |

We open the image before we keep it, so a file that only claims to be an image is refused.

## Example endpoint

This Node.js server checks the signature, downloads the image, turns it grey and sends it back. It reads the raw body, because the signature is over the bytes we sent. It uses [Express 5](https://expressjs.com/), [standardwebhooks](https://www.npmjs.com/package/standardwebhooks) and [sharp](https://sharp.pixelplumbing.com/).

```js
import express from 'express';
import sharp from 'sharp';
import { Webhook } from 'standardwebhooks';

const app = express();
const webhook = new Webhook(process.env.IMAGENHUB_WEBHOOK_SECRET);

app.post('/finish', express.raw({ type: 'application/json' }), async (req, res) => {
  let call;

  try {
    call = webhook.verify(req.body, req.headers);
  } catch {
    return res.status(401).type('text/plain').send('invalid signature');
  }

  const source = await fetch(call.image_url);

  if (!source.ok) {
    return res.status(502).type('text/plain').send('could not download the image');
  }

  const image = await sharp(Buffer.from(await source.arrayBuffer()))
    .grayscale()
    .png()
    .toBuffer();

  res.type('image/png').send(image);
});

app.listen(process.env.PORT ?? 3000);
```

Run it behind a public `https://` address, then enter that address with `/finish` as the step's **Endpoint URL**.

## When a call fails

The step fails and shows why. The steps after it on the same branch are skipped, and the other branches carry on.

We do not call your endpoint again by ourselves. Fix the problem, then click **Retry** on the run, or **Retry failed** in the results of a batch. A retry is a new run, with a new `run_id` and `webhook-id`.

::: tip
A retry uses the workflow as it was in that run. If you changed the **Endpoint URL**, click **Run** instead.
:::

| Message | What it means |
|---|---|
| Your endpoint answered *status* | The status was not `200`. If your answer is a short text, it follows the status, cut at 200 characters, for example **Your endpoint answered 401: invalid signature**. |
| Your endpoint did not answer within 10 seconds | The image did not arrive in time. Make the work faster. |
| Your endpoint answered with *content type*, not an image | The `Content-Type` was not `image/*`, for example **text/html** from an error page or a login page. |
| Your endpoint sent an image we could not read | The `Content-Type` said image, but the body could not be opened as one. |
| The image is over 20 MB | Send a smaller file, for example a JPEG or a smaller size. |
| The image is over 100 megapixels | Send an image with fewer pixels, for example 10,000 × 10,000 at most. |
| This address is not on the public internet | The address points to `localhost` or a private network. |
| Could not reach your endpoint | No answer came back, for example because the name was not found or the connection was refused. |
| The address must start with https:// | You see this in the step's settings, or when the workflow is saved. |

A redirect is not followed. It shows as its status, for example **Your endpoint answered 302**, so enter the final address.

## Price

The step is free for now: it costs **no credits**, and a failed call is never charged.

As with other steps, **Run selected** can reuse an earlier result of a step above the selected one, and then your endpoint is not called. This happens when the address and the input image are unchanged, even if you changed your server since. To call it again, select the **Call endpoint** step itself, or use **Run all**.

## Limits

- `https://` addresses only.
- Public addresses only. `localhost` and private networks are refused.
- Redirects are not followed.
- No automatic retry, and no fallback model.
- One image per call, so 20 photos make 20 calls.
- No limit on calls at the same time. A batch of 100 photos can reach your endpoint as up to 100 calls within seconds.
- Your answer must be at most 20 MB and 100 megapixels, and arrive within 10 seconds. You cannot answer later with a callback.
- You cannot add your own headers or an API key to the request. Use the signature to tell that it came from us.
- A **Call endpoint** step cannot go into a template. **Save as template** and **Convert to template** answer **A Call endpoint step can’t go into a template**.
