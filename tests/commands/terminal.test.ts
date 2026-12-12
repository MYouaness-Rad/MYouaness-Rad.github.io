import assert from "node:assert/strict"
import { test } from "node:test"
import { publicCatalog } from "../../lib/commands/catalog"
import { commandEvent, commandRequest, parseTool } from "../../lib/commands/contract"
import { parseCommand } from "../../lib/commands/parser"
import { validateProposals } from "../../lib/commands/registry"
import { createCommandHandler } from "../../server/command-terminal/handler"
import { orchestrate } from "../../server/command-terminal/orchestrator"
import type { Provider } from "../../server/command-terminal/provider"

const signal = new AbortController().signal
const request = commandRequest.parse({
  version: 1, session: "c2d5527c-89d2-4e8a-ae12-afec061e5cc9", command: "Find React projects and hide the sidebar.",
  context: {
    route: "home", section: "hero", project: null, projectFilter: null, experienceFilter: null,
    theme: "dark", accent: "default", sidebarOpen: true, resultIds: [],
  }, history: [],
})

test("local commands yield typed actions and free-form prompts fall through", () => {
  assert.deepEqual(parseCommand("filter projects React"), {
    kind: "actions", actions: [{ name: "filterProjects", args: { technology: "React" } }],
  })
  assert.equal(parseCommand("Show me React projects and hide the sidebar").kind, "ai")
  assert.equal(parseTool({ name: "setTheme", args: { theme: "arbitrary" } }), null)
})

test("catalog includes published project cards without private repository fields", () => {
  assert.ok(publicCatalog.some(item => item.slug === "turris-erp"))
  assert.ok(publicCatalog.every(item => Object.keys(item).every(key => ["id", "kind", "title", "description", "tags", "slug"].includes(key))))
})

test("unregistered, malformed, and cross-boundary actions are rejected", () => {
  assert.throws(() => validateProposals([{ name: "runShell", args: { command: "ls" } }]))
  assert.throws(() => validateProposals([{ name: "openExternal", args: { link: "https://example.com" } }]))
  assert.throws(() => validateProposals([{ name: "getPortfolio", args: { collection: "projects" } }]))
  assert.throws(() => validateProposals(Array(5).fill({ name: "clearFilters", args: {} })))
})

test("orchestrator resolves read calls, catalog results, and ordered UI proposals", async () => {
  let turn = 0
  const provider: Provider = async ({ input }) => {
    turn++
    if (turn === 1) return {
      output: [{ type: "function_call", name: "searchPortfolio", call_id: "read-1", arguments: '{"query":"React"}' }],
    }
    assert.equal(input.at(-1)?.type, "function_call_output")
    return { output: [], plan: {
      message: "Here are the results.", itemIds: ["turris-erp", "unknown"],
      actions: [{ name: "filterProjects", args: { technology: "React" } }, { name: "setSidebar", args: { open: false } }],
    } }
  }
  const result = await orchestrate(request, publicCatalog, provider, signal, () => {})
  assert.deepEqual(result.result.items?.map(item => item.id), ["turris-erp"])
  assert.deepEqual(result.actions.map(action => action.name), ["filterProjects", "setSidebar"])
})

test("orchestrator rejects unknown project targets and respects cancellation", async () => {
  const provider: Provider = async () => ({ output: [], plan: {
    message: "Opening project", itemIds: [], actions: [{ name: "openProject", args: { slug: "unpublished" } }],
  } })
  await assert.rejects(orchestrate(request, publicCatalog, provider, signal, () => {}), /unknown_project/)
  await assert.rejects(orchestrate(request, publicCatalog, provider, AbortSignal.abort(), () => {}), { name: "AbortError" })
})

test("handler checks CORS, quotas, size, and versioned stream events before applying any actions", async () => {
  process.env.COMMAND_AI_ENABLED = "true"
  process.env.COMMAND_ALLOWED_ORIGINS = "https://myouaness-rad.github.io"
  const post = (body: string, origin = "https://myouaness-rad.github.io") =>
    new Request("https://example.com/api/command-terminal", { method: "POST", body, headers: { origin, "content-type": "application/json" } })
  const provider: Provider = async () => ({
    output: [], plan: { message: "Project results", itemIds: ["turris-erp"], actions: [] },
  })
  const handle = createCommandHandler(publicCatalog, { provider, quota: async () => true })
  assert.equal((await handle(post("{}", "https://other.invalid"))).status, 403)
  assert.equal((await handle(post("{"))).status, 400)
  assert.equal((await handle(post("x".repeat(8193)))).status, 413)
  assert.equal((await createCommandHandler(publicCatalog, { provider, quota: async () => false })(post(JSON.stringify(request)))).status, 429)
  const response = await handle(post(JSON.stringify(request)))
  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type") ?? "", /application\/x-ndjson/)
  const events = (await response.text()).trim().split("\n").map(line => commandEvent.parse(JSON.parse(line)))
  assert.deepEqual(events.map(event => event.type), ["status", "result", "done"])
})
