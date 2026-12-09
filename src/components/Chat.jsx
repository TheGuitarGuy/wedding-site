import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { couple, registry, faqs, rsvp, chat } from '../data/content'

// Everything the bot is allowed to answer from; the Apps Script wraps it with the rules (chat.gs)
function weddingInfo() {
  return [
    `Couple: ${couple.partnerOne} & ${couple.partnerTwo}`,
    `Date: ${couple.date}`,
    `Time: ${couple.time}`,
    `Venue: ${couple.venue}, ${couple.location}`,
    'RSVP: with the RSVP button at the top of this website.',
    registry.url && `Registry: on ${registry.provider} at ${registry.url}`,
    'Frequently asked questions:',
    ...faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`),
    chat.notes.trim() && `More details:\n${chat.notes.trim()}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

async function ask(messages) {
  // same web app as RSVPs; text/plain keeps this a "simple" request with no CORS preflight
  const res = await fetch(rsvp.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ type: 'chat', info: weddingInfo(), messages }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.ok) throw new Error(data.error || `Chat failed (${res.status})`)
  return data.reply
}

// Opens the chat window from anywhere on the page (e.g. the button in the hero)
const OPEN_EVENT = 'wedding:open-chat'
export function openChat() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function ChatIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function Bubble({ role, children }) {
  const mine = role === 'user'
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line break-words ${
          mine ? 'rounded-br-md bg-sea-600 text-sand-50' : 'rounded-bl-md border border-sea-100 bg-white/80 dark:bg-sea-50 text-sea-900'
        }`}
      >
        {children}
      </div>
    </div>
  )
}

const BOTTOM = 'bottom-[max(1rem,env(safe-area-inset-bottom))]'

export default function Chat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([]) // { role: 'user' | 'assistant', content }
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  // keep the newest message in view
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending, error, open])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const send = async (question) => {
    const text = question.trim()
    if (!text || sending) return
    const asked = [...messages, { role: 'user', content: text }]
    setMessages(asked)
    setInput('')
    setError(null)
    setSending(true)
    try {
      const reply = await ask(asked)
      setMessages((m) => [...m, { role: 'assistant', content: reply }])
    } catch (err) {
      console.error(err)
      // put the question back so it can be sent again
      setMessages(messages)
      setInput(text)
      setError('Sorry, I couldn’t answer that just now. Please try again in a moment.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Ask a question"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            // sits above the button: phones get nearly the full width, larger screens a small card
            className="fixed z-[90] right-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] w-[calc(100vw-2rem)] sm:w-[22rem] h-[min(32rem,calc(100svh-9rem))] flex flex-col overflow-hidden rounded-3xl bg-sand-50 border border-sea-100 shadow-[0_20px_60px_rgba(15,40,50,0.3)] origin-bottom-right"
          >
            <div className="shrink-0 px-5 pt-4 pb-3 border-b border-sea-100">
              <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-sea-500">Questions?</p>
              <p className="mt-0.5 font-serif text-lg text-sea-900">Ask about the wedding</p>
            </div>

            <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-3" aria-live="polite">
              <Bubble role="assistant">
                Hi! Ask me anything about {couple.partnerOne} &amp; {couple.partnerTwo}’s wedding: the date, the venue, the registry…
              </Bubble>
              {messages.map((m, i) => (
                <Bubble key={i} role={m.role}>
                  {m.content}
                </Bubble>
              ))}
              {sending && (
                <div className="flex gap-1 px-2 py-2" aria-label="Thinking">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-sea-400"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
              {error && (
                <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                  {error}
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="shrink-0 border-t border-sea-100 pt-3 pb-2"
            >
              {chat.suggestions?.length > 0 && (
                // example questions guests can tap to ask, in a row that scrolls sideways
                <div className="no-scrollbar flex gap-2 overflow-x-auto overscroll-x-contain px-3 pb-3" aria-label="Example questions">
                  {chat.suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => send(q)}
                      disabled={sending}
                      className="shrink-0 whitespace-nowrap rounded-full border border-sea-300 px-3 py-1.5 text-xs text-sea-700 transition-colors hover:border-sea-500 hover:bg-sea-50 dark:hover:bg-sea-100 disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-2 px-3">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Type a question"
                  aria-label="Your question"
                  className="flex-1 min-w-0 rounded-full border border-sea-200 bg-white/80 dark:bg-sea-50 px-4 py-2.5 text-base text-sea-900 placeholder:text-sea-400/70 outline-none transition-colors focus:border-sea-500 focus:ring-2 focus:ring-sea-200"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="shrink-0 px-4 rounded-full bg-sea-600 text-sand-50 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-sea-700 disabled:opacity-50"
                >
                  Ask
                </button>
              </div>
              <p className="mt-2 px-3 text-center text-[10px] text-sea-600/70">AI answers can be wrong. Check anything important with us.</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close questions' : 'Ask a question'}
        aria-expanded={open}
        className={`fixed z-[90] right-4 ${BOTTOM} w-14 h-14 flex items-center justify-center rounded-full bg-sea-600 text-sand-50 shadow-[0_10px_30px_rgba(15,40,50,0.35)] transition-colors hover:bg-sea-700`}
      >
        {open ? <span className="text-3xl leading-none" aria-hidden="true">&times;</span> : <ChatIcon />}
      </button>
    </>
  )
}
