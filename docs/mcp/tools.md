---
outline: [2, 3]
---

# Tool Reference

The server has 28 tools. They run on the same account, credits, templates and tasks as the [REST API](/api/), and each tool that has a matching REST call links to it.

Your client may list fewer. Your [role](/mcp/connecting#who-gets-which-tools) decides which tools it is offered, and the [workflow tools](#workflows) appear only where [Workflows](/guide/workflows) is available.

| Group | Tools |
|---|---|
| [Templates](#templates) | [`list-templates`](#list-templates), [`get-template`](#get-template), [`create-template`](#create-template), [`update-template`](#update-template) |
| [Models](#models) | [`list-models`](#list-models), [`list-model-news`](#list-model-news) |
| [Image uploads](#image-uploads) | [`create-upload-url`](#create-upload-url), [`confirm-upload`](#confirm-upload) |
| [Generations](#generations) | [`generate-image`](#generate-image), [`get-task`](#get-task), [`list-tasks`](#list-tasks) |
| [Print designs](#print-designs) | [`get-design-options`](#get-design-options), [`clone-design`](#clone-design), [`redesign-design`](#redesign-design), [`locate-design`](#locate-design) |
| [Workflows](#workflows) | [`list-node-types`](#list-node-types), [`list-workflows`](#list-workflows), [`get-workflow`](#get-workflow), [`create-workflow`](#create-workflow), [`update-workflow`](#update-workflow), [`run-workflow`](#run-workflow), [`get-run`](#get-run), [`list-runs`](#list-runs), [`cancel-run`](#cancel-run), [`retry-run`](#retry-run) |
| [Credits and analytics](#credits-and-analytics) | [`get-credits`](#get-credits), [`get-credit-usage`](#get-credit-usage), [`get-analytics`](#get-analytics) |

`generate-image`, `clone-design`, `redesign-design`, `run-workflow` and `retry-run` start work that charges credits.

## Typical workflow

1. [`list-templates`](#list-templates) or [`list-models`](#list-models): see what's available.
2. [`get-template`](#get-template): see the inputs a template accepts.
3. [`create-upload-url`](#create-upload-url), then [`confirm-upload`](#confirm-upload): only for an image that isn't already at a public URL.
4. [`generate-image`](#generate-image): start a generation. It returns a task id with status `created`.
5. [`get-task`](#get-task): poll until status is `success`, then read the image URLs.

## Templates

### `list-templates`

Lists your organization's own templates, each with its id, name, description, thumbnail and model. Public templates are not included.

| Parameter | Type | Description |
|---|---|---|
| `s` | string | Search templates by name. |
| `model_id` | integer | Only templates using this model. |
| `per_page` | integer | Results per page (1–100, default 15). |
| `page` | integer | Page number. |

Returns a paginated list of templates. REST equivalent: [`GET /templates`](/api/listTemplates) with `ownership=private`.

### `get-template`

Full detail for one template, including the exact inputs it accepts: `default_inputs`, the model's `input` schema, and any `prompt_variables`. Call this before `generate-image`.

| Parameter | Type | Description |
|---|---|---|
| `template_id` | string · **required** | Template UUID (from `list-templates`). |

Returns the full template. REST equivalent: [`GET /templates/{template}`](/api/getTemplate).

### `create-template`

Saves a new [template](/guide/templates): a model with its default inputs, and optionally post-processing steps and a fallback.

| Parameter | Type | Description |
|---|---|---|
| `name` | string · **required** | Name for the template. |
| `model_id` | integer · **required** | Model the template generates with (from `list-models`). |
| `description` | string | What the template produces. |
| `default_inputs` | object | Generation inputs as field → value, such as `{"prompt": "…"}`, using the field names in the model's `input` schema. |
| `post_processing` | array | Up to 10 steps run in order on every generated image, each `{"model": "…", "params": {…}}`. `model` is the name of a model whose `post_processable` is true in `list-models`, such as `imagenhub/remove-background`. `params` is optional. |
| `fallback_template_id` | string | UUID of the template to switch to when this one's model fails on every provider. See [fallback templates](/guide/fallback-template). |

Returns the created template. REST equivalent: [`POST /templates`](/api/createTemplate).

### `update-template`

Edits one of your organization's templates. Send `template_id` and only the fields to change; the rest stay as they are. A [locked template](/guide/template-lock) is refused.

| Parameter | Type | Description |
|---|---|---|
| `template_id` | string · **required** | Template UUID (from `list-templates`). |
| `name` | string | New name. |
| `description` | string | New description. |
| `model_id` | integer | Model to switch the template to (from `list-models`). |
| `default_inputs` | object | Inputs to change. Merged over the current ones, so `{"prompt": "…"}` changes only the prompt. |
| `post_processing` | array | Replaces the whole list of steps, so include the ones to keep. `[]` removes them all. |
| `fallback_template_id` | string | UUID of the new fallback template. An empty string removes the fallback. |

Returns the updated template. REST equivalent: [`PUT /templates/{template}`](/api/updateTemplate).

## Models

### `list-models`

Lists the available models and each model's `input` schema: the fields `generate-image` accepts when called with a `model_id` or `model_name`. A model whose `post_processable` is true can also be a post-processing step in a template.

| Parameter | Type | Description |
|---|---|---|
| `s` | string | Search models by name. |
| `owner` | string | Filter by owner / provider slug (e.g. `openai`). |
| `sort_by` | string | `created_at` (default) or `name`. |
| `sort_direction` | string | `asc` or `desc` (default `desc`). |

Returns a paginated list of models. REST equivalent: [`GET /models`](/api/listModels).

### `list-model-news`

The news ImagenHub publishes when a model is added, updated or deprecated, newest first.

| Parameter | Type | Description |
|---|---|---|
| `search` | string | Text to find in the owner, model name, headline or content. |
| `type` | string | `add`, `update` or `deprecation`. |
| `from` | string | First day to include, `YYYY-MM-DD`. |
| `to` | string | Last day to include, `YYYY-MM-DD`. |
| `per_page` | integer | Results per page (1–20, default 10). |
| `page` | integer | Page number. |

Returns a paginated list of news, each with its `date`, `type`, `owner`, `model_name`, `headline`, `subheadline`, `notes` and `source`.

## Image uploads

Use these two tools for an image held as a local file. An image already at a stable public `https` URL can go straight into `generate-image`.

### `create-upload-url`

Creates a one-time URL to send an image to. Send the image bytes to `upload_url` as an HTTP `PUT` with the returned `headers` unchanged. When that answers 2xx, pass `path` to `confirm-upload`.

This tool takes no parameters.

Returns `upload_url`, `headers`, `path`, `expires_at` and `max_bytes`. REST equivalent: [`POST /images/upload-url`](/api/createImageUploadUrl).

### `confirm-upload`

Checks the uploaded image and hosts it. Each `path` can be confirmed once; to send the image again, create a new URL.

| Parameter | Type | Description |
|---|---|---|
| `path` | string · **required** | The `path` from `create-upload-url`, after the `PUT` succeeded. |

Returns a new `path` to use as an image input, with its `url`, `size_bytes` and `expires_at`. Hosted copies expire, so upload the image again rather than relying on one for long. REST equivalent: [`POST /images/confirm`](/api/confirmImageUpload).

## Generations

### `generate-image`

Starts a generation from a template or a model. Asynchronous: returns a task id with status `created`. Poll [`get-task`](#get-task) for the result. Charges credits.

Provide exactly one of `template_id`, `model_id` and `model_name`.

| Parameter | Type | Description |
|---|---|---|
| `template_id` | string | Template UUID to generate from. |
| `model_id` | integer | Model id to generate from directly. |
| `model_name` | string | Full model name to generate from directly, as `list-models` shows it, such as `imagenhub/facecutout`. |
| `inputs` | object | Generation inputs as field → value, such as `{"prompt": "a corgi"}`, using the field names in the model's `input` schema. Image fields take URLs, or a `path` from `confirm-upload`. Fields the template already sets can be left out. |
| `variables` | object | Values for the template's prompt variables, as key → value. |
| `provider_id` | integer | Force a specific provider; omit to auto-select. |

Returns the created task. REST equivalent: [`POST /process`](/api/process).

### `get-task`

Status and result of one generation. While running, status is `created` or `processing`; when `success`, the response includes the output image URLs. It also reads the tasks that `clone-design` and `redesign-design` start.

| Parameter | Type | Description |
|---|---|---|
| `task_id` | string · **required** | Task id from `generate-image`, `clone-design` or `redesign-design`. |

Returns the task with its status and, when finished, output images, plus its `steps`: the generation and each post-processing step, with the attempts each made. REST equivalent: [`GET /tasks/{task}`](/api/getTask).

### `list-tasks`

Your organization's generation requests, newest first, with status, model, output links and cost. Combine filters to review a batch, such as the failed requests from one template.

| Parameter | Type | Description |
|---|---|---|
| `status` | string | `created`, `processing`, `success` or `error`. Separate several with commas. |
| `post_processing_status` | string | `pending`, `processing`, `success` or `failed`. Separate several with commas. |
| `model_id` | integer | Only requests run on this model. |
| `template_id` | string | Only requests from this template (UUID), or `none` for requests made without one. |
| `api_key_id` | integer | Only requests made with this API key. |
| `metadata` | object | Only requests carrying all of these labels, such as `{"order_id": "A-1001"}`. |
| `created_after` | string | Only requests created at or after this time, ISO 8601. |
| `created_before` | string | Only requests created before this time, ISO 8601. |
| `per_page` | integer | Results per page (1–100, default 15). |
| `cursor` | string | The `meta.next_cursor` of the previous page. |

Returns a page of tasks. REST equivalent: [`GET /tasks`](/api/listTasks).

## Print designs

These tools turn a product photo into a print-ready design file. A run crops the photo to the printed design, generates, upscales, removes the background and resizes to a print canvas. Only the image is required; every step has a default.

### `get-design-options`

The options for a design run: the default prompt and recommended models for cloning and redesigning, the models each step can use, and the print sizes. Call this before changing any default.

This tool takes no parameters.

Returns `missions` and `steps`. REST equivalent: [`GET /batch/design/options`](/api/designOptions).

### `clone-design`

Reproduces the design in a product photo faithfully, as a print-ready file. Asynchronous: poll [`get-task`](#get-task) with the returned task id. Charges credits.

| Parameter | Type | Description |
|---|---|---|
| `image` | string · **required** | The product photo: a `path` from `confirm-upload` (preferred), a stable `https` URL, or a data URI. Up to 20 MB and 40 megapixels. |
| `model` | string | Name of the model to generate with. Omit for the recommended default. |
| `prompt` | string | Your own prompt. Omit for the default from `get-design-options`. |
| `steps` | object | Changes to the `upscale`, `remove_background` and `resize` steps, described below. Every step always runs. |

In `steps`, each step takes a `model`. `upscale` and `remove_background` also take `params`, the fields in that model's own `input` schema. `resize` also takes a `preset` from `get-design-options`, or a `width` and `height` in pixels:

```json
{
  "remove_background": { "model": "imagenhub/remove-background" },
  "resize": { "width": 4500, "height": 5400 }
}
```

Returns the created task. REST equivalent: [`POST /batch/design/clone`](/api/designClone).

### `redesign-design`

Reimagines the design in a product photo: the same subjects, words and mood, with a new composition, typography and style. It takes the same parameters as [`clone-design`](#clone-design), runs the same steps and charges credits.

Returns the created task. REST equivalent: [`POST /batch/design/redesign`](/api/designRedesign).

### `locate-design`

Finds the printed design in a product photo without starting a run. `clone-design` and `redesign-design` already do this themselves, so use it only to check the crop first.

| Parameter | Type | Description |
|---|---|---|
| `image` | string · **required** | The product photo, as in `clone-design`. |

Returns the design's box (`box_2d`, from 0 to 1000, y first), its tilt (`rotation_degrees`) and a `confidence`. When the result can be trusted, it also returns `crop_path`, an upright crop to pass as `image` to `clone-design` or `redesign-design`, and `crop_url` to view it. Otherwise `fallback` is true and `fallback_reason` says why. REST equivalent: [`POST /batch/design/locate`](/api/designLocate).

## Workflows

A [workflow](/guide/workflows) is a graph of steps: nodes, joined by edges. Build one with `list-node-types` and `create-workflow`, start it with `run-workflow`, then poll `get-run`. These tools appear only where Workflows is available.

### `list-node-types`

The node types a workflow can be built from. Call this before `create-workflow`.

This tool takes no parameters.

Returns two lists. `flow` holds the fixed types: `input`, `reference`, `prompt`, `variables` and `output`. `kinds` holds the types that run a model, such as `edit`, each with its `models`, and each model with its input ports, `settings` and `credit_cost`.

### `list-workflows`

Your organization's saved workflows, most recently saved first.

| Parameter | Type | Description |
|---|---|---|
| `per_page` | integer | Results per page (1–100, default 15). |
| `cursor` | string | The `meta.next_cursor` of the previous page. |

Returns a page of workflows, each as `get-workflow` returns it.

### `get-workflow`

One saved workflow in full.

| Parameter | Type | Description |
|---|---|---|
| `id` | string · **required** | Workflow id (from `list-workflows` or `create-workflow`). |

Returns the workflow with its `nodes`, `edges` and `version`. Send that `version` to `update-workflow` to save a change.

### `create-workflow`

Saves a new workflow at version 1. Saving checks only the shape of the document; `run-workflow` checks the rest and says what to fix. To run, a workflow needs exactly one `input` and at least one `output`, with a step wired into each output.

| Parameter | Type | Description |
|---|---|---|
| `name` | string · **required** | Name for the workflow, up to 255 characters. |
| `nodes` | array · **required** | The steps, described below. |
| `edges` | array · **required** | The wires between nodes, described below. `[]` for none. |

Each node takes:

| Field | Type | Description |
|---|---|---|
| `id` | string · **required** | Your own id for the node, unique in the workflow, up to 64 characters. |
| `type` | string · **required** | A type from `list-node-types`. |
| `position` | object · **required** | Where the node sits on the canvas, as `x` and `y` in pixels. |
| `name` | string | A label shown on the canvas. |
| `models` | array | On a node that runs a model: the models to try in order, each `{"model": "…", "settings": {…}}`. The next one runs only if the one before it fails. |
| `images` | array | On `input` and `reference`: image URLs, or a `path` from `confirm-upload`. An `input` holds one image, or none when `run-workflow` is sent one. |
| `text` | string | On `prompt`: the prompt for every step it is wired into. |
| `inline` | boolean | On `prompt`: true draws it inside the one step it feeds, false as its own box. |
| `rows` | array | On `variables`: rows of values for the `{{name}}` placeholders in the prompts it is wired into, such as `{"style": "watercolor"}`. A run uses one row. |

Each edge takes:

| Field | Type | Description |
|---|---|---|
| `id` | string · **required** | Your own id for the edge, unique in the workflow, up to 64 characters. |
| `source` | string · **required** | Id of the node it starts from. |
| `source_port` | string · **required** | That node's output: `images`, `prompt` on a prompt node, `variables` on a variables node, or `fallback` on a node that runs a model. |
| `target` | string · **required** | Id of the node it goes to. |
| `target_port` | string · **required** | That node's input: its key in `list-node-types`, such as `image_urls`, or `images` on an output. |

An edge from one step's `fallback` output to another step's `fallback` input makes the second step the backup, tried once all of the first step's models have failed.

Returns the saved workflow with its id.

### `update-workflow`

Replaces a saved workflow's name, nodes and edges. Send the whole document, not only the part that changed.

| Parameter | Type | Description |
|---|---|---|
| `id` | string · **required** | Workflow id. |
| `version` | integer · **required** | The version you last read. If the workflow has been saved since, nothing changes and the reply names the current version. |
| `name`, `nodes`, `edges` | **required** | As in [`create-workflow`](#create-workflow). |

Returns the workflow at its new version.

### `run-workflow`

Starts a run of a saved workflow and returns at once. Its steps run in the background and charge credits as they succeed. Poll [`get-run`](#get-run) for the result.

| Parameter | Type | Description |
|---|---|---|
| `id` | string · **required** | Workflow id. |
| `image` | string | Image to run on in place of the one saved on the input: an `https` URL, or a `path` from `confirm-upload`. |
| `variables` | object | The row of values for this run, as name → value, such as `{"style": "watercolor"}`. Call once per row to run several. |

Returns the run with status `running`. A workflow that can't run is refused with what to fix, node by node.

### `get-run`

Status and result of one run. Poll it until the status is `succeeded`, `failed` or `cancelled`.

| Parameter | Type | Description |
|---|---|---|
| `id` | string · **required** | Run id (from `run-workflow` or `retry-run`). |

Returns the run's status, error and credits charged so far, and for each node its status, error, the models it tried and the images it made.

### `list-runs`

One workflow's runs, newest first.

| Parameter | Type | Description |
|---|---|---|
| `workflow_id` | string · **required** | Workflow whose runs to list. |
| `batch_id` | string | Only the runs of this batch, a run's `batch_id`. |
| `per_page` | integer | Results per page (1–100, default 15). |
| `cursor` | string | The `meta.next_cursor` of the previous page. |

Returns a page of runs, each as `get-run` returns it.

### `cancel-run`

Cancels a run that is still going. Steps that haven't started are skipped. A step already running finishes, is charged, and shows its result.

| Parameter | Type | Description |
|---|---|---|
| `id` | string · **required** | Run id. |

Returns the run. A run that has already ended is refused.

### `retry-run`

Starts a new run from one that failed or was cancelled. Steps that succeeded are carried over at no charge, and the rest are charged as usual. It uses the workflow as it was for the first run, so later edits don't apply.

| Parameter | Type | Description |
|---|---|---|
| `id` | string · **required** | Id of the run that failed or was cancelled. |

Returns the new run. A run that is still going or that succeeded is refused, and so is a cancelled run while a step is still finishing.

## Credits and analytics

### `get-credits`

Your organization's current credit balance. Free to call.

This tool takes no parameters.

Returns `subscription_quota`, `credit_balance` (the top-up balance), `credits_remaining` (the two added together) and `plan_renews_at`, among others. A negative `credits_remaining` is taken out of the next credits added. REST equivalent: [`GET /credits/balance`](/api/getCreditBalance).

### `get-credit-usage`

Credits used over a period, with refunds for failed tasks already taken off.

| Parameter | Type | Description |
|---|---|---|
| `start` | string | Start time, ISO 8601, rounded down to the hour. Defaults to 24 hours before `end`. |
| `end` | string | End time, ISO 8601, rounded up to the hour. Defaults to now. |
| `timeframe` | string | Size of each step in the series: `hour`, `day` (default), `week` or `month`. |

Returns `consumed_credits` for the whole period and a `time_series`.

### `get-analytics`

What your organization ran over a period, as the Analytics page in the dashboard counts it. Needs a Pro plan.

| Parameter | Type | Description |
|---|---|---|
| `range` | string | `7d` (default), `30d` or `90d`, today included. Leave out when sending `start` and `end`. |
| `start` | string | First day, `YYYY-MM-DD` in UTC. Send it with `end`. |
| `end` | string | Last day, `YYYY-MM-DD` in UTC, at most 90 days in all. |
| `template_id` | string | Only this template's runs (UUID). |
| `model_id` | integer | Only tasks run on this model. |
| `api_key_id` | integer | Only tasks made with this API key. |
| `group_by` | string | Adds groups: `error` for the most common errors, or `template`, `model` or `campaign` for the ones with the most runs. |

Returns `totals` and `previous_totals`, the same span just before. Each counts `tasks`, `template_runs`, `rejected_by_model` (the model refused the request) and `imagenhub_errors` (ImagenHub failed). Only finished tasks are counted, so the last few minutes can be missing.
