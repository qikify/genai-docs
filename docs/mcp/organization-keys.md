# Moving Off Organization Keys

In mid-January 2027, the MCP server stops accepting organization API keys. Until then they keep working. Connect by [signing in](#sign-in) instead, or with a [personal key](#use-a-personal-key).

**The REST API is not changing.** Organization keys keep working there, including the key you connected to Teeinblue.

## Is my connection affected?

It is if your MCP client sends an organization key to `https://api.imagenhub.ai/mcp`. A client that signs in through the browser is not affected.

To see what kind of key you have, open **API Keys** in the [dashboard](https://imagenhub.ai) as an owner or admin. The **Owner** column says **Organization** for an organization key, and **You** or a member's name for a personal one. Every key created before 22 December 2026 is an organization key.

## Why it is changing

An organization key belongs to no one in particular, so an agent that holds one can use every MCP tool, whatever the person running it is allowed to do. Signing in and personal keys both act as a member of the organization, with that member's [role](/guide/organization#roles).

## Sign in

Best for Claude, Claude Code, Codex and any client that can open a browser. Remove the old connection, then add the server again without a key.

### Claude

If you added ImagenHub to `claude_desktop_config.json`, delete its entry from the file and restart Claude Desktop. Then add it as a connector, as in [Connecting a Client](/mcp/connecting#claude).

### Claude Code

```bash
claude mcp remove imagenhub
claude mcp add --transport http imagenhub https://api.imagenhub.ai/mcp
```

Then run `/mcp`, pick **imagenhub**, and press **Allow** in your browser. If you gave the server another name, use that name in the first command.

### Codex

```bash
codex mcp remove imagenhub
codex mcp add imagenhub --url https://api.imagenhub.ai/mcp
codex mcp login imagenhub
```

For other clients, see [Connecting a Client](/mcp/connecting).

## Use a personal key

Best for scripts, servers and clients that can't open a browser.

1. Open **API Keys** in the [dashboard](https://imagenhub.ai) and click **Create Key**. Every member can create one.
2. If you are an owner or admin, choose **You** under **Owned by**. Editors and viewers don't see this choice, because their keys are always personal.
3. Copy the key. It is shown only once.
4. Put it in place of the old key in your client or script. The URL and the `Authorization: Bearer` header stay the same.

A personal key:

- acts as you, with your role, so a viewer's key can't generate images
- spends the organization's credits, and can have its own [credit limit](/guide/api-key-limits)
- stops working when you leave the organization, so for an automation, create it from the account of someone who will stay

An automation can also call the [REST API](/api/) with an organization key instead of the MCP server.

## After the change

The MCP server refuses an organization key, so a client that still sends one can no longer connect. Follow the steps above to connect it again. Your templates, tasks and credits are not affected.
