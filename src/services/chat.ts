export type ChatRole = "system" | "user" | "assistant"

export type ChatMessage = {
  role: ChatRole
  content: string
}

export async function sendChatMessage(messages: ChatMessage[]): Promise<string> {
  let response: Response
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    })
  } catch {
    throw new Error("Tidak bisa terhubung ke layanan chat. Periksa koneksi internet Anda.")
  }

  if (!response.ok) {
    let message = "Maaf, Neobot sedang tidak bisa merespons. Coba lagi sebentar lagi."
    try {
      const data = await response.json()
      if (typeof data?.error === "string" && data.error) message = data.error
    } catch {
      // ignore invalid error payload
    }
    throw new Error(message)
  }

  if (!response.body) {
    throw new Error("Maaf, Neobot tidak mengirim respons. Coba lagi sebentar lagi.")
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let fullText = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith("data:")) continue
      const data = line.slice(5).trim()
      if (!data || data === "[DONE]") continue

      try {
        const parsed = JSON.parse(data)
        const delta = parsed?.choices?.[0]?.delta?.content
        if (typeof delta === "string") fullText += delta
      } catch {
        // ignore malformed streaming chunks
      }
    }
  }

  return fullText.trim()
}
