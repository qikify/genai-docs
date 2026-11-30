# Tasks API changes

A task now has one shape on every endpoint, in webhooks, on the stream and over MCP. The old keys, routes and messages that stood beside it are **removed as of 30 November 2026**. They had been announced for removal on 18 January 2027 and are gone earlier.

If you call the API or receive our webhooks, check each section below.

## Task callbacks and webhooks

`data` is the task itself. Three keys that were sent beside it are gone:

| Before | Now |
|---|---|
| `data.task_id` | `data.id` |
| `data.template_id` | `data.template.id`, and `data.template` is `null` without a template |
| `data.url` | Build it: `GET /api/tasks/{data.id}` |

`data.model` and `data.error` are objects: `data.model.name`, `data.error.type`, `data.error.message`. See the [payload](/guide/webhooks#task-callback-payload).

This applies to task callbacks, `task.succeeded` and `task.failed` event webhooks, and `task.failed` alerts.

## Task fields

On `GET /tasks/{id}` and every other reply that returns a task:

| Removed key | Read instead |
|---|---|
| `model_id` | `model.id` |
| `template_id` | `template.id` |
| `personal_access_token_id` | `api_key.id` |
| `user_id` | Nothing: a task is always your own account's |
| `credit_cost` | `total_credit_cost`, the whole request's cost, post-processing included |
| `children_credit_cost` | Included in `total_credit_cost` |
| `message`, `error_message` | `error.message` |
| `outcome` | `error.type`, `null` unless the task failed |
| `thumbnail` | `thumbnail_url` |
| `images` | `input` for the images sent, `output` for the results |
| `output_expired` | `output_expires_at` |
| `updated_at` | `ended_at` |
| `node_run_id` | `workflow_run` |
| `children` | `steps`, below |
| `root_task_id`, `chain_step` | Nothing: post-processing steps are not listed as tasks of their own |
| `logs`, `attempts` | `attempts` are inside each of `steps` |

## Steps

`GET /tasks/{id}` and the MCP `get-task` tool add `steps`: the generation first, then each post-processing step, each with its model, status, output, error, times and the attempts it made. The task list, webhooks and the stream do not carry `steps`. The fields are in the [API reference](/api/getTask).

## Removed endpoints

All three are replaced by `GET /tasks` with filters:

| Removed | Use |
|---|---|
| `GET /tasks/active` | `GET /tasks?status=created,processing&model_id={id}&template_id={id or none}` |
| `GET /models/{model}/runs` | `GET /tasks?model_id={id}` |
| `GET /templates/{template}/runs` | `GET /tasks?template_id={id}` |

`GET /tasks` pages by cursor: pass `meta.next_cursor` back as `cursor`. It has no `page` and no total. `GET /tasks/active` only looked back 15 minutes; add `created_after` if you need the same.

## Stream

`GET /tasks/{id}/stream` sends named events only. Each `task` event's data is the task. The unnamed messages are gone, so **a handler on `onmessage` no longer receives anything**. Listen for `task`:

```javascript
source.addEventListener('task', (event) => {
  const task = JSON.parse(event.data);
});
```

The old message's `output_paths` has no replacement key: use the links in `output`.
