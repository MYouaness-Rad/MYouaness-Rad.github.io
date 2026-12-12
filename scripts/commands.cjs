const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { execFileSync } = require("node:child_process")

const root = path.resolve(__dirname, "..")
const mode = process.argv[2]
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-commands-"))

try {
  const entries = mode === "test"
    ? ["tests/commands/terminal.test.ts"]
    : ["lib/commands/catalog.ts"]
  execFileSync(process.execPath, [
    require.resolve("typescript/bin/tsc"),
    "--target", "ES2022", "--module", "commonjs", "--skipLibCheck", "--strict",
    "--resolveJsonModule", "--esModuleInterop", "--outDir", temp, ...entries,
  ], { cwd: root, stdio: "inherit" })
  fs.symlinkSync(path.join(root, "node_modules"), path.join(temp, "node_modules"), "dir")

  if (mode === "test") {
    execFileSync(process.execPath, ["--test", path.join(temp, "tests/commands/terminal.test.js")], { stdio: "inherit" })
  } else if (mode === "sync") {
    if (!process.argv[3]) throw new Error("Supply the path to the resume-backend-service checkout.")
    const destination = path.resolve(process.argv[3])
    const packagePath = path.join(destination, "package.json")
    const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"))
    if (packageJson.name !== "resume-backend-service") throw new Error("Expected the resume-backend-service checkout.")

    const { publicCatalog } = require(path.join(temp, "lib/commands/catalog.js"))
    const files = [
      "server/command-terminal/handler.ts", "server/command-terminal/orchestrator.ts",
      "server/command-terminal/provider.ts", "server/command-terminal/quota.ts",
      "lib/commands/catalog-search.ts", "lib/commands/contract.ts", "lib/commands/registry.ts",
    ]
    for (const file of files) {
      fs.mkdirSync(path.dirname(path.join(destination, file)), { recursive: true })
      fs.copyFileSync(path.join(root, file), path.join(destination, file))
    }
    fs.writeFileSync(path.join(destination, "server/command-terminal/catalog.json"), JSON.stringify(publicCatalog, null, 2) + "\n")
    fs.writeFileSync(path.join(destination, "api/command-terminal.ts"), [
      'import catalog from "../server/command-terminal/catalog.json"',
      'import { createCommandHandler } from "../server/command-terminal/handler"',
      'import { itemSchema } from "../lib/commands/contract"',
      '',
      'export default { fetch: createCommandHandler(itemSchema.array().parse(catalog)) }',
      '',
    ].join("\n"))
    const vercelPath = path.join(destination, "vercel.json")
    const vercel = JSON.parse(fs.readFileSync(vercelPath, "utf8"))
    vercel.functions = { ...vercel.functions, "api/command-terminal.ts": { maxDuration: 25, supportsCancellation: true } }
    fs.writeFileSync(vercelPath, JSON.stringify(vercel, null, 2) + "\n")
    packageJson.dependencies.zod = "3.25.67"
    fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n")
  } else {
    throw new Error("Use test or sync.")
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
