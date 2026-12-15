const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

async function postJson(path, payload, fallbackMessage) {
  let response
  let rawText
  try {
    response = await fetch(apiBaseUrl + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    rawText = await response.text()
  } catch (error) {
    if (error instanceof TypeError) throw new Error(fallbackMessage, { cause: error })
    throw error
  }

  let data = null
  if (rawText) {
    try {
      data = JSON.parse(rawText)
    } catch {
      // A proxy can return a non-JSON error page.
    }
  }
  if (!response.ok) throw new Error(data?.error || data?.detail || fallbackMessage)
  return data
}

export async function submitQuote(payload) {
  const data = await postJson('/api/quotes', payload, 'The quote service is unavailable. Please try again.')
  if (data?.accepted !== true) throw new Error('Unexpected response from the quote service. Please try again.')
}

export async function requestChatReply(payload) {
  const data = await postJson('/api/chat', payload, 'The assistant is unavailable. Please try again.')
  if (!data?.reply) throw new Error('Received an empty response from the assistant.')
  return data
}
