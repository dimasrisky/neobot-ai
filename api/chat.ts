export const config = { runtime: "edge" }

const SYSTEM_PROMPT =
  "You are Neobot, a helpful and concise AI assistant created by Dimas. Reply in the same language as the user unless asked otherwise."

type IncomingMessage = {
  role?: unknown
  content?: unknown
}

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Metode tidak didukung." }, 405)
  }

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return jsonResponse({ error: "Layanan chat belum dikonfigurasi di server." }, 500)
  }

  let payload: { messages?: unknown }
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: "Format permintaan tidak valid." }, 400)
  }

  const rawMessages = Array.isArray(payload?.messages) ? (payload.messages as IncomingMessage[]) : []
  const messages = rawMessages
    .filter(
      (message) =>
        (message?.role === "user" || message?.role === "assistant") &&
        typeof message?.content === "string" &&
        message.content.trim().length > 0
    )
    .slice(-20)
    .map((message) => ({
      role: message.role as "user" | "assistant",
      content: (message.content as string).slice(0, 8000),
    }))

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return jsonResponse({ error: "Pesan pengguna tidak ditemukan." }, 400)
  }

  const upstream = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-flash",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      stream: true,
      max_tokens: 2000,
      temperature: 0.7,
    }),
  })

  if (!upstream.ok) {
    console.error("DeepSeek request failed with status", upstream.status)
    const status = upstream.status === 402 ? 402 : upstream.status === 429 ? 429 : 502
    const error =
      upstream.status === 401
        ? "API key DeepSeek tidak valid. Periksa kembali konfigurasi server."
        : upstream.status === 402
          ? "Kredit API DeepSeek tidak cukup. Silakan isi ulang saldo DeepSeek Anda."
          : upstream.status === 429
            ? "Terlalu banyak permintaan. Coba lagi sebentar lagi."
            : "Maaf, Neobot sedang tidak bisa merespons. Coba lagi sebentar lagi."
    return jsonResponse({ error }, status)
  }

  if (!upstream.body) {
    return jsonResponse({ error: "Respons DeepSeek kosong." }, 502)
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}
