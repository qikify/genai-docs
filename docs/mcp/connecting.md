# Connecting a Client

The MCP server is a single endpoint. Add it to your MCP client, sign in to ImagenHub in the browser, and the client discovers the tools automatically. There is no key to copy.

For clients that can't sign in, and for scripts and servers, [use a personal key](#using-a-personal-key) instead.

::: warning Organization keys stop working here in mid-January 2027
If your client connects with an organization API key, see [Moving Off Organization Keys](/mcp/organization-keys).
:::

## Endpoint

| Environment | URL |
|---|---|
| Production | `https://api.imagenhub.ai/mcp` |

The transport is Streamable HTTP — the client sends requests and reads responses over this one URL.

## Signing in

1. Add the endpoint to your client — see the steps for [Claude](#claude), [Claude Code](#claude-code), [Cursor](#cursor-now-grok-build), [VS Code](#vs-code) or [Codex](#codex).
2. The client opens your browser. Sign in to ImagenHub if you aren't signed in already.
3. The allow page names the app, your account, the organization you're working in, and the site it sends you back to.
4. Press **Allow**.

### What the connection acts as

The app acts as you, in the organization you're working in, with your role there. Generations spend that organization's credits.

The connection is not tied to the organization named on the allow page. When you switch organization in ImagenHub, the app switches with you, and its next call uses the new organization, its credits and your role in it. Check which organization you're in before you ask for a large batch.

## Claude

These steps cover claude.ai and Claude Desktop.

1. Open **Customize → Connectors**, press **Add**, then **Add custom connector**.
2. Enter the server URL and press **Continue**:

   ```
   https://api.imagenhub.ai/mcp
   ```

3. Name it ImagenHub, then press **Add**.
4. Press **Connect**, sign in to ImagenHub if asked, then press **Allow**.

The Free plan allows one custom connector. On a Team or Enterprise plan, an owner adds the connector first under **Organization settings → Connectors**, then each member connects it.

## Claude Code

Add the server:

```bash
claude mcp add --transport http imagenhub https://api.imagenhub.ai/mcp
```

Then run `/mcp` in Claude Code, pick **imagenhub**, and follow the steps in your browser.

## Cursor (now Grok Build)

Add the server to `~/.cursor/mcp.json` for every project, or to `.cursor/mcp.json` for one:

```json
{
  "mcpServers": {
    "imagenhub": {
      "url": "https://api.imagenhub.ai/mcp"
    }
  }
}
```

Then follow the sign-in prompts.

## VS Code

1. In a chat, select **Copilot** as the session target.
2. Run **Chat: Open Customizations** from the Command Palette and select **MCP Servers**.
3. Select **Add Server**, choose **HTTP**, and enter `https://api.imagenhub.ai/mcp`.
4. Enter `imagenhub` as the server ID, then select **Global → Copilot Global**.
5. Complete the sign-in prompt in your browser.

## Codex

```bash
codex mcp add imagenhub --url https://api.imagenhub.ai/mcp
codex mcp login imagenhub
```

## Who gets which tools

Your [role](/guide/organization#roles) in the organization decides which tools the client is offered, whether you sign in or use a personal key.

| Role | Tools |
|---|---|
| Owner, Admin, Editor | All of them |
| Viewer | All except `generate-image`, `clone-design`, `redesign-design`, `locate-design`, `create-template`, `update-template`, `create-workflow`, `update-workflow`, `run-workflow`, `cancel-run` and `retry-run` |

The workflow tools appear only where [Workflows](/guide/workflows) is available.

If you switch to an organization where your role is different, reconnect the client to refresh its tool list.

## Using a personal key

Send a personal API key as a Bearer token:

```
Authorization: Bearer sk_igh_YOUR_KEY
```

The model itself never sees the key — your MCP client stores it and attaches it to every request, so keep keys in client config, not in prompts.

Need a key? Every member can create one from the [dashboard](https://imagenhub.ai) under **API Keys → Create Key**. Owners and admins choose **You** under **Owned by**. The key acts as you, with your role, in the organization you created it in, and stops working when you leave that organization.

### Claude Code

```bash
claude mcp add --transport http imagenhub \
  https://api.imagenhub.ai/mcp \
  --header "Authorization: Bearer sk_igh_YOUR_KEY"
```

### Cursor

In `mcp.json`, with the key in the `IMAGENHUB_API_KEY` environment variable:

```json
{
  "mcpServers": {
    "imagenhub": {
      "url": "https://api.imagenhub.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${env:IMAGENHUB_API_KEY}"
      }
    }
  }
}
```

### VS Code

In `~/.copilot/mcp-config.json`, with the key in the `IMAGENHUB_API_KEY` environment variable:

```json
{
  "mcpServers": {
    "imagenhub": {
      "type": "http",
      "url": "https://api.imagenhub.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${IMAGENHUB_API_KEY}"
      },
      "tools": ["*"]
    }
  }
}
```

### Codex

In `~/.codex/config.toml`, naming the environment variable that holds the key:

```toml
[mcp_servers.imagenhub]
url = "https://api.imagenhub.ai/mcp"
bearer_token_env_var = "IMAGENHUB_API_KEY"
```

### Other clients

Clients that read an `mcpServers` config take an HTTP server block:

```json
{
  "mcpServers": {
    "imagenhub": {
      "type": "http",
      "url": "https://api.imagenhub.ai/mcp",
      "headers": {
        "Authorization": "Bearer sk_igh_YOUR_KEY"
      }
    }
  }
}
```

## Verifying

Once connected, the client lists the ImagenHub tools. Ask the agent to "list my ImagenHub templates" to confirm the connection works end to end.

## Next

- [Tool Reference](/mcp/tools) — what the tools accept and return.
