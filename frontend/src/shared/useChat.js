import { useState } from 'react'
import { requestChatReply } from './api.js'

export function useChat(initialMessages) {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function sendMessage(rawText) {
    const text = rawText.trim()
    if (!text || sending) return

    const history = messages
      .filter((item) => item.id !== 'welcome')
      .slice(-10)
      .map(({ role, content }) => ({ role, content: content.slice(0, 1500) }))
    const encoder = new TextEncoder()
    while (encoder.encode(JSON.stringify({ message: text, history })).length > 16_384) history.shift()

    const userMessage = { id: `u-${Date.now()}`, role: 'user', content: text }
    setMessages((current) => [...current, userMessage])
    setInput('')
    setError('')
    setSending(true)

    try {
      const data = await requestChatReply({ message: text, history })
      setMessages((current) => [
        ...current,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          actions: Array.isArray(data.actions)
            ? data.actions.filter((action) => typeof action?.label === 'string' && typeof action.href === 'string'
              && (/^\/(?!\/)[a-z0-9/#-]*$/i.test(action.href) || /^tel:\+?[0-9]+$/.test(action.href)))
            : [],
        },
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return { messages, input, setInput, sending, error, sendMessage }
}
