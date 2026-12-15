import { useEffect, useRef, useState } from 'react'
import { business, content, fill } from '../../businessConfig.js'
import { useChat } from '../../shared/useChat.js'

const greeting = [{ id: 'welcome', role: 'assistant', content: fill(content.chat.welcome) }]

export function Chat() {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const inputRef = useRef(null)
  const log = useRef(null)
  const { messages, input, setInput, sending, error, sendMessage } = useChat(greeting)

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, open, sending])

  return (
    <div className="m-chat">
      {open && (
        <section className="m-chat-panel" id="modern-chat" role="dialog" aria-label={business.name + ' assistant'} onKeyDown={(event) => {
          if (event.key === 'Escape') close()
        }}>
          <header><h2>{business.name} assistant</h2><button type="button" aria-label="Close chat" onClick={close}>×</button></header>
          <div className="m-chat-log" ref={log} role="log" aria-label="Conversation">
            {messages.map(({ id, role, content: text, actions }) => <div className={'m-message m-' + role} key={id}>
              <p>{text}</p>
              {actions?.map(({ label, href }) => <a className="m-text-link" key={href} href={href}>{label}</a>)}
            </div>)}
          </div>
          <div className="m-chat-prompts">
            {content.chat.prompts.map((prompt) => <button key={prompt} type="button" disabled={sending} onClick={() => sendMessage(fill(prompt))}>{fill(prompt)}</button>)}
          </div>
          {error && <p role="alert" className="m-error">{error}</p>}
          <form onSubmit={(event) => { event.preventDefault(); sendMessage(input) }}>
            <input ref={inputRef} aria-label="Your message" placeholder="Ask about catering" maxLength={1000} value={input} onChange={(event) => setInput(event.target.value)} />
            <button type="submit" className="m-button m-button-small" disabled={sending || !input.trim()}>Send</button>
          </form>
        </section>
      )}
      <button className="m-button m-chat-launch" ref={trigger} type="button" aria-expanded={open} aria-controls={open ? 'modern-chat' : undefined} onClick={() => setOpen(!open)}>
        {open ? 'Close chat' : 'Ask us'}
      </button>
    </div>
  )
}
