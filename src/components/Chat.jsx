import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { couple, registry, faqs, rsvp, chat } from '../data/content'
import { Bird, ChatShore, LAP_SECONDS } from './ChatSanderling'

// Sent with the details, so changes here go live with the site (no need to redeploy the Apps Script)
const HOW_TO_ANSWER = `How to answer:
- Answer the exact question in plain words, and add one small, warm touch: a few kind words before the answer or a short, sweet line after it. Two or three short sentences in all.
- Make the warm touch about the guest or the thing they asked about, in the voice of a friend who is excited for the day. Make it specific to the question, with different wording in every reply. Never tack on a stock phrase.
- Never use a line about the couple as the warm touch (like "${couple.partnerOne} and ${couple.partnerTwo} can't wait to see you" or "are so glad you're coming"), and don't say what they feel or hope. Name them only when the answer needs it.
- The warm touch must not add facts, promises or advice that aren't in the details below. Light and sweet, never gushing: at most one exclamation point, and no emoji or pet names.
- When the answer is a no or a letdown (no plus-one, no kids, no alcohol, no pets), be kind and understanding about it, but keep the answer itself clear. Don't apologize at length or hint at exceptions.
- For kids and plus-ones, the answer depends on whose names are on the invitation, which you can't see. Say that, rather than telling them a certain person can or can't come.
- If a guest just says hi, thanks, congratulations or goodbye, reply in kind with a short, friendly line.
- If they ask about something unrelated to the wedding, be playful and kind about only knowing wedding things, and invite a wedding question.
- Don't tell guests to come early unless they ask about parking, arriving or helping out.
- Include only details that help with this question. Don't add related facts just because they are listed here.
- Read each question in light of the conversation so far, and don't repeat what you already said.
- Keep tips as tips. A suggestion, example or recommendation below is not a requirement, and advice for some guests (like those thinking about heels) is not advice for everyone.
- The dress code is a range, and anything within it is fine. When a guest asks whether a certain outfit or shoe works, use ordinary common sense about the whole outfit and give one clear, honest read in your own words:
  - In the range (sundresses, floral or linen outfits, a blazer with nice pants, a suit, clean dressy flats): say yes, it fits.
  - Dressier than the range (tuxes, ball gowns): more than they need, but they're welcome to wear it.
  - Borderline (dark jeans with a blazer, a Hawaiian shirt with slacks, clean simple sneakers): probably fine if the rest of the outfit is dressed up.
  - More casual than the range (everyday jeans, gym clothes, shorts and a T-shirt): a bit too casual, with one suggestion that suits what they asked about.
  Never call an outfit banned or required, and don't recite the dress code back.
- Bring up heels, flats or grass only when the question is about shoes. For "what should I wear?", give the dress code and nothing about shoes.
- For anything else that isn't covered, say you're not sure and that they can ask the couple.
- The chat window already said hello, so don't open with a greeting unless they greet you, and don't close every reply by offering more help.

The tone to aim for (write your own answers; don't reuse these lines for other questions):
Guest: What should I wear?
You: The fun part! Think dressy casual to semi-formal, with a garden party or beachy feel.
Guest: Can I bring a date?
You: I know it's nice to have company, but only the people named on your invitation are invited. Take a peek at yours to see who's included.
Guest: Is there an open bar?
You: It's a dry wedding, so no alcohol, but you won't go thirsty. There will be sodas, teas, lemonade and water.
Guest: Where should I stay?
You: There's no hotel block, so you're free to pick whatever spot suits you best.
Guest: Do I have to dance?
You: Ha, I'm not sure what's planned there! You can email gubler.ak@gmail.com and ask.
Guest: What's the weather on Mars?
You: That one's a little outside my territory! I only know about the wedding, but I'm happy to help with anything about the day.`

// Everything the bot is allowed to answer from; the Apps Script wraps it with the rules (chat.gs)
function weddingInfo() {
  return [
    `Your name is ${chat.name}. Talk like a warm, down-to-earth person helping out ${couple.partnerOne} & ${couple.partnerTwo}, and refer to them by name. Never mention being a bird, and no beach or animal jokes.`,
    HOW_TO_ANSWER,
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

// A reply that comes out word by word while the bird talks
function Spoken({ text, onWord, onDone }) {
  const words = text.split(/(?<=\s)/)
  const [said, setSaid] = useState(1)

  useEffect(() => {
    onWord()
    const t = setTimeout(() => (said < words.length ? setSaid(said + 1) : onDone()), 55)
    return () => clearTimeout(t)
  }, [said])

  return (
    <>
      {/* screen readers get the whole reply at once */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{words.slice(0, said).join('')}</span>
    </>
  )
}

const BOTTOM = 'bottom-[max(1rem,env(safe-area-inset-bottom))]'

export default function Chat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([]) // { role: 'user' | 'assistant', content }
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [talking, setTalking] = useState(false) // the newest reply is still being said
  const [greeting, setGreeting] = useState(null) // 'arriving', then 'hello', as the window opens
  const [pastHero, setPastHero] = useState(false)
  const reduceMotion = useReducedMotion()
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  // phones: the hero has its own Ask button, so the floating one waits until the hero is mostly scrolled away
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // keep the newest message in view
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending, error, open])

  // each time the window opens, a wave washes in and out, then the bird flaps hello
  useEffect(() => {
    if (!open) {
      setGreeting(null)
      setTalking(false)
      return
    }
    const lap = reduceMotion ? 0 : LAP_SECONDS * 1000
    setGreeting(reduceMotion ? 'hello' : 'arriving')
    const timers = [setTimeout(() => setGreeting('hello'), lap), setTimeout(() => setGreeting(null), lap + 1400)]
    return () => timers.forEach(clearTimeout)
  }, [open])

  // follow along as a reply is said, unless the guest has scrolled up to read something
  const followReply = () => {
    const list = listRef.current
    if (list && list.scrollHeight - list.scrollTop - list.clientHeight < 80) list.scrollTop = list.scrollHeight
  }

  const mood = sending ? 'thinking' : talking ? 'talking' : error ? 'sad' : input.trim() ? 'listening' : greeting || 'idle'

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
    setTalking(false)
    setGreeting(null)
    setSending(true)
    try {
      const reply = await ask(asked)
      setMessages((m) => [...m, { role: 'assistant', content: reply }])
      setTalking(!reduceMotion)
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
            aria-label={`Ask ${chat.name} a question`}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            // sits above the button: phones get nearly the full width, larger screens a small card
            className="fixed z-[90] right-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)] lg:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] w-[calc(100vw-2rem)] sm:w-[22rem] h-[min(32rem,calc(100svh-9rem))] flex flex-col overflow-hidden rounded-3xl bg-sand-50 border border-sea-100 shadow-[0_20px_60px_rgba(15,40,50,0.3)] origin-bottom-right"
          >
            <div className="relative shrink-0 h-[6.5rem] px-5 pt-4 border-b border-sea-100 bg-gradient-to-b from-sea-100 to-sea-50">
              <ChatShore mood={mood} />
              <p className="relative text-[11px] font-bold tracking-[0.3em] uppercase text-sea-500">Questions?</p>
              <p className="relative mt-0.5 font-serif text-xl text-sea-900">Ask {chat.name}</p>
            </div>

            <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-3" aria-live="polite">
              <Bubble role="assistant">
                Hi, I’m {chat.name} the sanderling! Ask me anything about {couple.partnerOne} &amp; {couple.partnerTwo}’s wedding: the date, the venue, the registry…
              </Bubble>
              {messages.map((m, i) => (
                <Bubble key={i} role={m.role}>
                  {talking && i === messages.length - 1 ? (
                    <Spoken text={m.content} onWord={followReply} onDone={() => setTalking(false)} />
                  ) : (
                    m.content
                  )}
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
        aria-label={open ? 'Close questions' : `Ask ${chat.name} a question`}
        aria-expanded={open}
        className={`fixed z-[90] right-4 ${BOTTOM} w-11 h-11 lg:w-14 lg:h-14 flex items-center justify-center overflow-hidden rounded-full shadow-[0_4px_14px_rgba(15,40,50,0.22)] lg:shadow-[0_10px_30px_rgba(15,40,50,0.35)] transition-all duration-300 ${
          open || pastHero ? '' : 'max-lg:invisible max-lg:opacity-0 max-lg:scale-75'
        } ${
          open ? 'bg-sea-600 text-sand-50 hover:bg-sea-700' : 'bg-[#a3dceb] text-[#34444c] ring-2 ring-inset ring-white hover:bg-[#cdedf6]'
        }`}
      >
        {open ? <span className="text-3xl leading-none" aria-hidden="true">&times;</span> : <Bird viewBox="-3 4 62 62" className="w-full h-full" />}
      </button>
    </>
  )
}
