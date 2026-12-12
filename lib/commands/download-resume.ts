import { config } from "@/lib/config"

export async function downloadResume(signal?: AbortSignal) {
  const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.GENERATE_PDF}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
    signal,
  })
  if (!response.ok) throw new Error("Could not generate the résumé. Please try again.")
  const blob = await response.blob()
  signal?.throwIfAborted()
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `Mina_Youaness_Resume_${new Date().getFullYear()}.pdf`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
