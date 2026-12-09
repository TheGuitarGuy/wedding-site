import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { couple, rsvp } from '../data/content'

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'Pescatarian', 'Gluten-free', 'Dairy-free', 'Nut allergy', 'Shellfish allergy', 'Kosher', 'Halal']

const EMPTY = {
  name: '',
  hasPlusOne: null, // 'yes' | 'no'
  plusOne: '',
  attending: null, // 'yes' | 'no'
  dietaryTags: [],
  dietary: '', // anything not covered by the tags
  kidsComing: null, // 'yes' | 'no'
  kids: [{ name: '', dietary: '' }],
  // split up so the browser's saved-address autofill can fill every part
  street: '',
  street2: '',
  city: '',
  state: '',
  zip: '',
  email: '',
  phone: '',
  website: '', // honeypot: hidden from people, so only bots fill it in
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Each step is one screen; steps that only matter for guests who are coming drop out for those who aren't
function stepsFor(form) {
  const coming = form.attending === 'yes'
  return ['name', 'plusOne', 'attending', ...(coming ? ['dietary', 'kids'] : []), 'address', 'contact', 'review']
}

function validate(step, form) {
  switch (step) {
    case 'name':
      return form.name.trim() ? null : 'Please enter your name.'
    case 'plusOne':
      if (!form.hasPlusOne) return 'Please choose one.'
      if (form.hasPlusOne === 'yes' && !form.plusOne.trim()) return 'Please enter your plus one’s name.'
      return null
    case 'attending':
      return form.attending ? null : 'Please let us know if you can make it.'
    case 'kids':
      if (!form.kidsComing) return 'Please choose one.'
      if (form.kidsComing === 'yes' && form.kids.some((k) => !k.name.trim())) return 'Please add a name for each child.'
      return null
    case 'address':
      return [form.street, form.city, form.state, form.zip].every((v) => v.trim()) ? null : 'Please fill in your full mailing address.'
    case 'contact':
      if (!EMAIL_RE.test(form.email.trim())) return 'Please enter a valid email.'
      if (form.phone.replace(/\D/g, '').length < 7) return 'Please enter a valid phone number.'
      return null
    default:
      return null
  }
}

// One row in the sheet; the Apps Script matches these keys to your column headers
function toRow(form) {
  const coming = form.attending === 'yes'
  const kids = coming && form.kidsComing === 'yes' ? form.kids.filter((k) => k.name.trim()) : []
  return {
    name: form.name.trim(),
    plusOne: form.hasPlusOne === 'yes' ? form.plusOne.trim() : '',
    attending: coming ? 'Yes' : 'No',
    dietary: coming ? [...form.dietaryTags, form.dietary.trim()].filter(Boolean).join(', ') : '',
    kidsComing: coming ? (kids.length ? 'Yes' : 'No') : '',
    kids: kids.map((k) => k.name.trim()).join(', '),
    kidsDietary: kids.filter((k) => k.dietary.trim()).map((k) => `${k.name.trim()}: ${k.dietary.trim()}`).join('; '),
    kidList: kids.map((k) => ({ name: k.name.trim(), dietary: k.dietary.trim() })),
    kidsCount: kids.length,
    partySize: coming ? (form.hasPlusOne === 'yes' ? 2 : 1) : 0, // adults only; kids are counted separately
    address: [
      [form.street, form.street2].map((v) => v.trim()).filter(Boolean).join(', '),
      `${form.city.trim()}, ${form.state.trim()} ${form.zip.trim()}`,
    ].join('\n'),
    email: form.email.trim(),
    phone: form.phone.trim(),
    website: form.website,
  }
}

async function submit(row) {
  if (!rsvp.endpoint) throw new Error('RSVP endpoint not set (rsvp.endpoint in content.js)')
  // text/plain keeps this a "simple" request, which Apps Script accepts without a CORS preflight
  const res = await fetch(rsvp.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(row),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.ok) throw new Error(data.error || `RSVP failed (${res.status})`)
}

const INPUT =
  'w-full rounded-xl border border-sea-200 bg-white/80 dark:bg-sea-50 px-4 py-3 text-base text-sea-900 placeholder:text-sea-400/70 outline-none transition-colors focus:border-sea-500 focus:ring-2 focus:ring-sea-200'

function Choice({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full rounded-xl border px-4 py-3.5 text-left font-serif text-lg transition-colors ${
        selected ? 'border-sea-500 bg-sea-50 text-sea-900 ring-2 ring-sea-200' : 'border-sea-200 bg-white/80 dark:bg-sea-50 text-sea-800 hover:border-sea-300'
      }`}
    >
      {children}
    </button>
  )
}

function Question({ title, hint, children }) {
  return (
    <div>
      <h3 className="font-serif text-2xl sm:text-3xl text-sea-900 leading-tight">{title}</h3>
      {hint && <p className="mt-1.5 text-sm text-sea-700/70 font-light">{hint}</p>}
      <div className="mt-5 space-y-3">{children}</div>
    </div>
  )
}

function Review({ row }) {
  const items = [
    ['Name', row.name],
    ['Plus one', row.plusOne || 'None'],
    ['Attending', row.attending],
    row.attending === 'Yes' && ['Dietary restrictions', row.dietary || 'None'],
    row.attending === 'Yes' && ['Kids coming', row.kidsComing === 'Yes' ? row.kids : 'No'],
    row.kidsDietary && ['Kids’ dietary restrictions', row.kidsDietary],
    ['Address', row.address],
    ['Email', row.email],
    ['Phone', row.phone],
  ].filter(Boolean)
  return (
    <dl className="divide-y divide-sea-100 rounded-xl border border-sea-100 bg-white/60 dark:bg-sea-50/60">
      {items.map(([k, v]) => (
        <div key={k} className="px-4 py-2.5">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sea-500">{k}</dt>
          <dd className="mt-0.5 text-sm text-sea-900 whitespace-pre-line break-words">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function Rsvp({ open, onClose }) {
  const [form, setForm] = useState(EMPTY)
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)
  const [error, setError] = useState(null)
  const [status, setStatus] = useState('idle') // idle | sending | done
  const panelRef = useRef(null)

  const steps = stepsFor(form)
  const step = steps[Math.min(index, steps.length - 1)]
  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }))
    setError(null)
  }
  const setKid = (i, patch) => set({ kids: form.kids.map((k, j) => (j === i ? { ...k, ...patch } : k)) })

  // start fresh each time it opens after a finished RSVP
  useEffect(() => {
    if (!open) return
    if (status === 'done') {
      setForm(EMPTY)
      setIndex(0)
      setStatus('idle')
    }
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      html.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // move focus to the first field of each step
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => panelRef.current?.querySelector('input:not([name="website"]), textarea, button[aria-pressed]')?.focus({ preventScroll: true }), 260)
    return () => clearTimeout(t)
  }, [open, step, status])

  const back = () => {
    setError(null)
    setDir(-1)
    setIndex((i) => Math.max(0, i - 1))
  }

  const next = async (e) => {
    e?.preventDefault()
    const problem = validate(step, form)
    if (problem) return setError(problem)
    if (step !== 'review') {
      setDir(1)
      setIndex((i) => i + 1)
      return
    }
    setStatus('sending')
    try {
      await submit(toRow(form))
      setStatus('done')
    } catch (err) {
      console.error(err)
      setStatus('idle')
      setError('Sorry, something went wrong sending your RSVP. Please try again in a moment.')
    }
  }

  // picking an answer to a yes/no question moves straight on
  const choose = (patch) => {
    set(patch)
    setDir(1)
    setIndex((i) => i + 1)
  }

  const body = {
    name: (
      <Question title="What’s your name?">
        <input className={INPUT} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Full name" autoComplete="name" />
      </Question>
    ),
    plusOne: (
      <Question title="Will you be bringing a plus one?">
        <div className="grid grid-cols-2 gap-3">
          <Choice selected={form.hasPlusOne === 'yes'} onClick={() => set({ hasPlusOne: 'yes' })}>Yes</Choice>
          <Choice selected={form.hasPlusOne === 'no'} onClick={() => choose({ hasPlusOne: 'no' })}>No</Choice>
        </div>
        {form.hasPlusOne === 'yes' && (
          <input className={INPUT} value={form.plusOne} onChange={(e) => set({ plusOne: e.target.value })} placeholder="Their full name" />
        )}
      </Question>
    ),
    attending: (
      <Question title="Will you be joining us?" hint={`${couple.date} · ${couple.venue}`}>
        <Choice selected={form.attending === 'yes'} onClick={() => choose({ attending: 'yes' })}>Joyfully accepts</Choice>
        <Choice selected={form.attending === 'no'} onClick={() => choose({ attending: 'no' })}>Regretfully declines</Choice>
      </Question>
    ),
    dietary: (
      <Question title="Any dietary restrictions?" hint={`Tap any that apply${form.hasPlusOne === 'yes' ? ', including your plus one’s' : ''}. Skip if none.`}>
        <div className="flex flex-wrap gap-2">
          {DIETARY_OPTIONS.map((opt) => {
            const on = form.dietaryTags.includes(opt)
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={on}
                onClick={() => set({ dietaryTags: on ? form.dietaryTags.filter((t) => t !== opt) : [...form.dietaryTags, opt] })}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  on ? 'border-sea-500 bg-sea-50 text-sea-900 ring-2 ring-sea-200' : 'border-sea-200 bg-white/80 dark:bg-sea-50 text-sea-800 hover:border-sea-300'
                }`}
              >
                {on && <span aria-hidden="true">✓ </span>}
                {opt}
              </button>
            )
          })}
        </div>
        <textarea
          className={`${INPUT} min-h-[4.5rem] resize-none`}
          value={form.dietary}
          onChange={(e) => set({ dietary: e.target.value })}
          placeholder="Anything else? Other allergies, notes…"
        />
      </Question>
    ),
    kids: (
      <Question title="Will any kids be coming with you?">
        <div className="grid grid-cols-2 gap-3">
          <Choice selected={form.kidsComing === 'yes'} onClick={() => set({ kidsComing: 'yes' })}>Yes</Choice>
          <Choice selected={form.kidsComing === 'no'} onClick={() => choose({ kidsComing: 'no' })}>No</Choice>
        </div>
        {form.kidsComing === 'yes' && (
          <div className="space-y-3 pt-2">
            {form.kids.map((kid, i) => (
              <div key={i} className="rounded-xl border border-sea-100 bg-white/50 dark:bg-sea-50/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sea-500">Child {i + 1}</span>
                  {form.kids.length > 1 && (
                    <button type="button" onClick={() => set({ kids: form.kids.filter((_, j) => j !== i) })} className="text-xs text-sea-600 underline underline-offset-2">
                      Remove
                    </button>
                  )}
                </div>
                <input className={INPUT} value={kid.name} onChange={(e) => setKid(i, { name: e.target.value })} placeholder="Name" />
                <input className={INPUT} value={kid.dietary} onChange={(e) => setKid(i, { dietary: e.target.value })} placeholder="Dietary restrictions (optional)" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => set({ kids: [...form.kids, { name: '', dietary: '' }] })}
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sea-600 hover:text-sea-800"
            >
              + Add another child
            </button>
          </div>
        )}
      </Question>
    ),
    address: (
      <Question title="What’s your mailing address?" hint="So we can send a thank-you note.">
        <input className={INPUT} name="address-line1" value={form.street} onChange={(e) => set({ street: e.target.value })} placeholder="Street address" autoComplete="address-line1" />
        <input className={INPUT} name="address-line2" value={form.street2} onChange={(e) => set({ street2: e.target.value })} placeholder="Apt, suite, unit (optional)" autoComplete="address-line2" />
        <input className={INPUT} name="city" value={form.city} onChange={(e) => set({ city: e.target.value })} placeholder="City" autoComplete="address-level2" />
        <div className="grid grid-cols-2 gap-3">
          <input className={INPUT} name="state" value={form.state} onChange={(e) => set({ state: e.target.value })} placeholder="State" autoComplete="address-level1" />
          <input className={INPUT} name="postal-code" value={form.zip} onChange={(e) => set({ zip: e.target.value })} placeholder="ZIP" inputMode="numeric" autoComplete="postal-code" />
        </div>
      </Question>
    ),
    contact: (
      <Question title="How can we reach you?">
        <input className={INPUT} type="email" inputMode="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="Email" autoComplete="email" />
        <input className={INPUT} type="tel" inputMode="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="Phone number" autoComplete="tel" />
      </Question>
    ),
    review: (
      <Question title="Does this look right?">
        <Review row={toRow(form)} />
      </Question>
    ),
  }

  const done = status === 'done'
  const progress = done ? 1 : index / (steps.length - 1)
  const isChoiceStep = step === 'attending' || (step === 'plusOne' && form.hasPlusOne !== 'yes') || (step === 'kids' && form.kidsComing !== 'yes')

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="rsvp"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-sea-900/60 backdrop-blur-sm sm:p-6"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="RSVP"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            // phones: a full-height sheet; larger screens: a centered card
            className="relative w-full sm:max-w-lg h-[100svh] sm:h-auto sm:max-h-[min(44rem,calc(100svh-3rem))] flex flex-col bg-sand-50 sm:rounded-3xl shadow-[0_30px_80px_rgba(15,40,50,0.35)] overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between px-6 pt-5 pb-3">
              <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-sea-500">RSVP</p>
              <button type="button" onClick={onClose} aria-label="Close RSVP" className="-mr-2 w-10 h-10 flex items-center justify-center text-3xl leading-none text-sea-600 hover:text-sea-900">
                &times;
              </button>
            </div>
            <div className="shrink-0 mx-6 h-1 rounded-full bg-sea-100 overflow-hidden">
              <motion.div className="h-full bg-sea-500 rounded-full" animate={{ width: `${Math.max(progress, 0.04) * 100}%` }} transition={{ duration: 0.35 }} />
            </div>

            {done ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-12">
                <p className="font-script text-5xl text-sea-700 mb-4">Thank you!</p>
                <p className="text-sea-700/80 font-light max-w-xs">
                  {form.attending === 'yes'
                    ? `We can’t wait to celebrate with you on ${couple.date}.`
                    : 'We’ll miss you, and we’re so grateful you let us know.'}
                </p>
                <button type="button" onClick={onClose} className="mt-8 px-7 py-3 rounded-full bg-sea-600 text-sand-50 text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-sea-700 transition-colors">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={next} className="flex-1 min-h-0 flex flex-col" noValidate>
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={(e) => set({ website: e.target.value })}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px] w-px h-px opacity-0"
                />
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 pt-7 pb-4">
                  <AnimatePresence mode="wait" initial={false} custom={dir}>
                    <motion.div
                      key={step}
                      custom={dir}
                      initial={{ opacity: 0, x: dir * 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: dir * -24 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >
                      {body[step]}
                    </motion.div>
                  </AnimatePresence>
                  {error && (
                    <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">
                      {error}
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex items-center justify-between gap-3 px-6 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-sea-100">
                  <button
                    type="button"
                    onClick={back}
                    className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-sea-600 hover:text-sea-900 ${index === 0 ? 'invisible' : ''}`}
                  >
                    &larr; Back
                  </button>
                  {!isChoiceStep && (
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="px-7 py-3 rounded-full bg-sea-600 text-sand-50 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-sea-700 disabled:opacity-60"
                    >
                      {step === 'review' ? (status === 'sending' ? 'Sending…' : 'Send RSVP') : 'Next'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
