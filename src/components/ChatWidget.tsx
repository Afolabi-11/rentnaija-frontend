import { useState, type FormEvent, type KeyboardEvent } from 'react'
import './ChatWidget.css'

type Role = 'user' | 'assistant'
type Listing = {
  property_id: string
  title: string
  area: string
  lga: string
  state: string
  city: string
  property_type: string
  bedrooms: number | null
  rent_amount: number | string
  rent_period: string
  extra_fees: unknown
}
type Message = { role: Role; content: string; listings?: Listing[] }

const LISTING_URL = import.meta.env.VITE_LISTING_URL || 'https://rentnaija-frontend.vercel.app/properties/{id}'
const SUPPORT_URL = import.meta.env.VITE_SUPPORT_URL || '/support.html'
const API = `${(import.meta.env.VITE_API_BASE_URL || 'https://capstone-rentnaija.onrender.com/api/v1').replace(/\/$/, '')}/assistant/chat`

function formatFees(fees: unknown) {
  if (fees == null) return 'Not specified'
  if (typeof fees === 'string') return fees
  if (Array.isArray(fees)) {
    if (!fees.length) return 'None disclosed'
    return fees.map((fee) => {
      if (!fee || typeof fee !== 'object') return String(fee)
      const item = fee as Record<string, unknown>
      const name = String(item.name || 'Additional fee')
      if (item.applicability === 'not_applicable') return `${name}: not applicable`
      if (item.amount == null) return `${name}: amount unconfirmed`
      return `${name}: ₦${Number(item.amount).toLocaleString()}${item.amount_type === 'percentage' ? '%' : ''}`
    }).join(' · ')
  }
  return 'See listing for disclosed charges'
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [items, setItems] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = text.trim()
    if (!content || busy || !agreed) return
    setBusy(true)
    setError('')
    const messages = [...items.map(({ role, content: message }) => ({ role, content: message })), { role: 'user' as const, content }].slice(-7)
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      })
      if (!response.ok) throw new Error('Request failed')
      const result = await response.json() as { success?: boolean; message?: string; data?: { reply?: string; listings?: Listing[] } }
      if (!result.success || !result.data) throw new Error(result.message || 'Assistant request failed')
      setItems((current) => [...current, { role: 'user', content }, { role: 'assistant', content: String(result.data?.reply || 'Please rephrase that.').slice(0, 2000), listings: Array.isArray(result.data?.listings) ? result.data.listings : [] }])
      setText('')
    } catch {
      setError('Message not sent. Try again shortly.')
    } finally {
      setBusy(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <>
      {!open ? (
        <button className="rn-launch" onClick={() => setOpen(true)} aria-label="Open RentNaija assistant">💬 Ask RentNaija</button>
      ) : (
        <section className="rn-panel" aria-label="RentNaija assistant">
          <div className="rn-head">
            <strong>RentNaija Assistant</strong>
            <button className="rn-x" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </div>
          {!agreed ? (
            <div className="rn-notice">
              <p><strong>Before you chat</strong></p>
              <p>This is an AI assistant. It can make mistakes and does not give legal advice.</p>
              <p>Your messages are sent to Google Gemini, which may process them outside Nigeria. Please do not enter personal, identity or payment details.</p>
              <button className="rn-btn" onClick={() => setAgreed(true)}>I understand, start chat</button>
            </div>
          ) : (
            <>
              <div className="rn-body" aria-live="polite">
                {items.length === 0 && <p className="rn-hint">Try: “2 bedroom flat in Yaba under 1 million a year”</p>}
                {items.map((message, index) => (
                  <div key={`${message.role}-${index}`}>
                    <div className={`rn-msg ${message.role === 'user' ? 'rn-user' : 'rn-bot'}`}>{message.content}</div>
                    {message.listings?.map((listing) => (
                      <article className="rn-card" key={listing.property_id}>
                        <h4>{listing.title}</h4>
                        <div>{listing.area}{listing.area && listing.lga ? ', ' : ''}{listing.lga}{listing.state ? `, ${listing.state}` : ''}</div>
                        {listing.bedrooms != null && <div>{listing.bedrooms} bedrooms · {listing.property_type}</div>}
                        <div className="rn-price">₦{Number(listing.rent_amount).toLocaleString()} per {listing.rent_period}</div>
                        <div>Extra fees: {formatFees(listing.extra_fees)}</div>
                        <a href={LISTING_URL.replace('{id}', encodeURIComponent(listing.property_id))} target="_blank" rel="noreferrer">View listing</a>
                      </article>
                    ))}
                  </div>
                ))}
                {busy && <p className="rn-hint">Searching…</p>}
                {error && <p className="rn-err" role="alert">{error}</p>}
              </div>
              <form className="rn-form" onSubmit={send}>
                <input aria-label="Message" value={text} maxLength={500} placeholder="Type your message" onChange={(event) => setText(event.target.value)} onKeyDown={handleKeyDown} />
                <button className="rn-btn" disabled={busy || !text.trim()}>Send</button>
              </form>
              <p className="rn-note">AI assistant: it can make mistakes. Do not share personal or payment details. Messages are processed by Google Gemini, possibly outside Nigeria. <a href={SUPPORT_URL}>Need a person? Contact support</a></p>
            </>
          )}
        </section>
      )}
    </>
  )
}
