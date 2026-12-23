# MCP Server

ImagenHub speaks the [Model Context Protocol](https://modelcontextprotocol.io) (MCP), so an AI agent — Claude, or any MCP-compatible client — can browse models and templates, generate images, and read back results by calling tools instead of writing HTTP requests by hand.

It's the same product as the [REST API](/api/) behind the scenes — the same account, credits, templates, and tasks. MCP just exposes them as agent-callable tools.

## When to use it

| Use the MCP server when… | Use the [REST API](/api/) when… |
|---|---|
| You want an AI agent to drive ImagenHub conversationally or autonomously | You're writing application code that calls ImagenHub directly |
| Your client already speaks MCP (Claude Desktop, Claude Code, …) | You need fine-grained control over each request |

## Endpoint

```
https://api.imagenhub.ai/mcp
```

A single MCP endpoint over Streamable HTTP. Add it to your client and sign in to ImagenHub in the browser. Clients that can't sign in, scripts and servers send a personal API key instead. See [Connecting a Client](/mcp/connecting).

Organization API keys stop working on the MCP server in mid-January 2027. See [Moving Off Organization Keys](/mcp/organization-keys).

## The tools

| Group | What an agent can do | Tools |
|---|---|---|
| [Templates](/mcp/tools#templates) | Find, read, create and edit templates | `list-templates`, `get-template`, `create-template`, `update-template` |
| [Models](/mcp/tools#models) | Look up models, their inputs and what changed | `list-models`, `list-model-news` |
| [Image uploads](/mcp/tools#image-uploads) | Host a local image to use as an input | `create-upload-url`, `confirm-upload` |
| [Generations](/mcp/tools#generations) | Generate images and read the results | `generate-image`, `get-task`, `list-tasks` |
| [Print designs](/mcp/tools#print-designs) | Turn a product photo into a print-ready design | `get-design-options`, `clone-design`, `redesign-design`, `locate-design` |
| [Workflows](/mcp/tools#workflows) | Build and run workflows of several steps | `list-node-types`, `list-workflows`, `get-workflow`, `create-workflow`, `update-workflow`, `run-workflow`, `get-run`, `list-runs`, `cancel-run`, `retry-run` |
| [Credits and analytics](/mcp/tools#credits-and-analytics) | Check credits and usage | `get-credits`, `get-credit-usage`, `get-analytics` |

## Typical workflow

1. **Discover** — `list-templates` or `list-models` to see what's available.
2. **Inspect** — `get-template` to see the inputs a template accepts.
3. **Generate** — `generate-image`. Generation is asynchronous; it returns a task id with status `created`.
4. **Poll** — `get-task` with that id until status is `success`, then read the output image URLs. `list-tasks` reviews earlier runs.

Each successful generation charges credits to the account, just like the REST API.

## Next

- [Connecting a Client](/mcp/connecting) — point Claude or another MCP client at the server.
- [Tool Reference](/mcp/tools) — every tool, its parameters, and what it returns.
