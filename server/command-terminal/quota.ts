import { createHmac } from "node:crypto"

const consume = `
for i, key in ipairs(KEYS) do
  if tonumber(redis.call('GET', key) or '0') >= tonumber(ARGV[(i-1)*2+1]) then return 0 end
end
for i, key in ipairs(KEYS) do
  if redis.call('INCR', key) == 1 then redis.call('EXPIRE', key, tonumber(ARGV[i*2])) end
end
return 1
`

export async function checkQuota(ip: string, session: string, signal: AbortSignal) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, COMMAND_QUOTA_SALT: salt } = process.env
  if (!url || !token || !salt) throw new Error("quota_unavailable")
  const digest = createHmac("sha256", salt).update(ip).digest("hex")
  const sessionDigest = createHmac("sha256", salt).update(session).digest("hex")
  const date = new Date().toISOString()
  const keys = [
    `portfolio:command:ip:${digest}:${date.slice(0, 16)}`,
    `portfolio:command:session:${sessionDigest}:${date.slice(0, 10)}`,
    `portfolio:command:daily:${date.slice(0, 10)}`,
    `portfolio:command:monthly:${date.slice(0, 7)}`,
  ]
  const reply = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", consume, keys.length, ...keys, 6, 120, 15, 172800, 100, 172800, 1500, 32 * 86400]),
    signal,
  })
  if (!reply.ok) throw new Error("quota_unavailable")
  const data: { result?: unknown } = await reply.json()
  if (data.result !== 0 && data.result !== 1) throw new Error("quota_unavailable")
  return data.result === 1
}
