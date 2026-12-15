'use client'
import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '../context/LanguageContext'
import { usePurchase } from '@/app/hooks/usePurchase'
import { createClient } from '@/lib/supabase/client'

const translations = {
  es: {
    title: 'Asistente de Migración AI',
    subtitle: 'Pregúntame sobre visas, costos, requisitos y más',
    placeholder: 'Ej: ¿Cuánto dinero necesito para ir a Irlanda?',
    send: 'Enviar',
    thinking: 'Pensando...',
    welcome: '¡Hola! 🌍 ¿Listo para tu aventura en el extranjero? Soy tu asistente de migración AI. Puedo ayudarte con visas, costos, requisitos y todo lo que necesitas para emigrar y trabajar legalmente abroad. ¿Por dónde empezamos?',
    error: 'Error al procesar tu mensaje. Intenta de nuevo.',
  },
  pt: {
    title: 'Assistente de Migração AI',
    subtitle: 'Pergunte-me sobre vistos, custos, requisitos e mais',
    placeholder: 'Ex: Quanto dinheiro preciso para ir à Irlanda?',
    send: 'Enviar',
    thinking: 'Pensando...',
    welcome: 'Olá! 🌍 Pronto para sua aventura no exterior? Sou seu assistente de migração AI. Posso ajudá-lo com vistos, custos, requisitos e tudo que você precisa para emigrar e trabalhar legalmente no exterior. Por onde começamos?',
    error: 'Erro ao processar sua mensagem. Tente novamente.',
  },
  en: {
    title: 'AI Migration Assistant',
    subtitle: 'Ask me about visas, costs, requirements and more',
    placeholder: 'E.g: How much money do I need to go to Ireland?',
    send: 'Send',
    thinking: 'Thinking...',
    welcome: 'Hi! 🌍 Ready for your adventure abroad? I\'m your AI migration assistant. I can help you with visas, costs, requirements and everything you need to emigrate and work legally abroad. Where do we start?',
    error: 'Error processing your message. Please try again.',
  },
}

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const BUTTON_SIZE = 56
const CHAT_WIDTH = 340
const CHAT_HEIGHT = 480
const GAP = 12
const INITIAL_BOTTOM = 80
const INITIAL_RIGHT = 20
const DRAG_THRESHOLD = 5

// Zonas seguras del teléfono (notch, barra inferior). En pantallas sin notch todo vale 0.
function getInsets() {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal)'
  document.body.appendChild(probe)
  const cs = getComputedStyle(probe)
  const insets = {
    t: parseFloat(cs.paddingTop) || 0,
    r: parseFloat(cs.paddingRight) || 0,
    b: parseFloat(cs.paddingBottom) || 0,
    l: parseFloat(cs.paddingLeft) || 0,
  }
  document.body.removeChild(probe)
  return insets
}

function getInitialPosition() {
  const ins = getInsets()
  return {
    x: window.innerWidth - INITIAL_RIGHT - BUTTON_SIZE - ins.r,
    y: window.innerHeight - INITIAL_BOTTOM - BUTTON_SIZE - ins.b,
  }
}

function clampButtonPosition(pos: { x: number; y: number }) {
  const ins = getInsets()
  return {
    x: Math.max(ins.l, Math.min(window.innerWidth - BUTTON_SIZE - ins.r, pos.x)),
    y: Math.max(ins.t, Math.min(window.innerHeight - BUTTON_SIZE - ins.b, pos.y)),
  }
}

function getChatPosition(buttonPos: { x: number; y: number }) {
  const ins = getInsets()
  // En pantallas bajas (móvil en horizontal) la ventana se encoge para que quepa entera
  const chatH = Math.min(CHAT_HEIGHT, window.innerHeight - 16 - ins.t - ins.b)
  let chatX = buttonPos.x + BUTTON_SIZE - CHAT_WIDTH
  let chatY = buttonPos.y - chatH - GAP

  if (chatY < 8 + ins.t) {
    chatY = buttonPos.y + BUTTON_SIZE + GAP
  }

  chatX = Math.max(8 + ins.l, Math.min(window.innerWidth - CHAT_WIDTH - 8 - ins.r, chatX))
  chatY = Math.max(8 + ins.t, Math.min(window.innerHeight - chatH - 8 - ins.b, chatY))

  return { x: chatX, y: chatY }
}

// Convierte las rutas de blueprint que menciona el asistente en enlaces pulsables.
const PAGE_PATH_RE =
  /((?:https?:\/\/)?(?:www\.)?(?:lifestylentravel\.com)?\/(?:work-and-study\/[a-z-]*[a-z]|work-and-holidays|nomada-digital|au-pair|pet-sitting|voluntariado|pricing))/g

function renderWithLinks(content: string) {
  return content.split(PAGE_PATH_RE).map((part, i) => {
    if (i % 2 === 0) return part
    const href = part.replace(/^(?:https?:\/\/)?(?:www\.)?lifestylentravel\.com/, '')
    return (
      <Link key={i} href={href} style={{ color: '#e8572a', fontWeight: 'bold', textDecoration: 'underline' }}>
        {part}
      </Link>
    )
  })
}

export default function AIChat() {
  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const pointerActiveRef = useRef(false)
  const didDragRef = useRef(false)
  const dragStartRef = useRef({ pointerX: 0, pointerY: 0, posX: 0, posY: 0 })
  const movedRef = useRef(0)
  const pathname = usePathname()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const { locale } = useLanguage()
  const { hasAccess } = usePurchase()
  const t = translations[locale]

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data: { session } }) => setIsLoggedIn(!!session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setMounted(true)
    setPosition(getInitialPosition())

    const onResize = () => {
      setPosition(prev => (prev ? clampButtonPosition(prev) : getInitialPosition()))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    function handlePointerMove(e: MouseEvent | TouchEvent) {
      if (!pointerActiveRef.current) return

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
      const dx = clientX - dragStartRef.current.pointerX
      const dy = clientY - dragStartRef.current.pointerY
      movedRef.current = Math.hypot(dx, dy)

      if (!didDragRef.current && movedRef.current >= DRAG_THRESHOLD) {
        didDragRef.current = true
        setIsDragging(true)
      }

      if (!didDragRef.current) return

      if ('touches' in e) e.preventDefault()

      setPosition(clampButtonPosition({
        x: dragStartRef.current.posX + dx,
        y: dragStartRef.current.posY + dy,
      }))
    }

    function handlePointerUp() {
      if (!pointerActiveRef.current) return

      if (!didDragRef.current) {
        setIsOpen(prev => !prev)
      }

      pointerActiveRef.current = false
      didDragRef.current = false
      movedRef.current = 0
      setIsDragging(false)
    }

    document.addEventListener('mousemove', handlePointerMove)
    document.addEventListener('mouseup', handlePointerUp)
    document.addEventListener('touchmove', handlePointerMove, { passive: false })
    document.addEventListener('touchend', handlePointerUp)
    document.addEventListener('touchcancel', handlePointerUp)

    return () => {
      document.removeEventListener('mousemove', handlePointerMove)
      document.removeEventListener('mouseup', handlePointerUp)
      document.removeEventListener('touchmove', handlePointerMove)
      document.removeEventListener('touchend', handlePointerUp)
      document.removeEventListener('touchcancel', handlePointerUp)
    }
  }, [])

  function handlePointerDown(e: React.MouseEvent | React.TouchEvent) {
    if (!position) return

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

    pointerActiveRef.current = true
    didDragRef.current = false
    movedRef.current = 0
    dragStartRef.current = {
      pointerX: clientX,
      pointerY: clientY,
      posX: position.x,
      posY: position.y,
    }
  }

  function buildApiMessages(allMessages: Message[]): Message[] {
    const conversation = allMessages.filter(
      m => m.role === 'user' || (m.role === 'assistant' && m.content !== t.welcome)
    )
    const firstUserIndex = conversation.findIndex(m => m.role === 'user')
    if (firstUserIndex === -1) return []
    return conversation.slice(firstUserIndex)
  }

  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 0) {
        return [{ role: 'assistant', content: t.welcome }]
      }
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', content: t.welcome }]
      }
      return prev
    })
  }, [locale, t.welcome])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage() {
    if (!input.trim() || loading) return
    const userMessage: Message = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    const apiMessages = buildApiMessages(newMessages)
    if (apiMessages.length === 0 || apiMessages[0].role !== 'user') {
      console.error('AI Chat client error: no user message to send', newMessages)
      setMessages([...newMessages, { role: 'assistant', content: t.error }])
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, locale, hasAccess }),
      })

      let data: { message?: string; error?: string } = {}
      try {
        data = await response.json()
      } catch (parseError) {
        console.error('AI Chat client error: invalid JSON response', parseError, response.status)
        setMessages([...newMessages, { role: 'assistant', content: t.error }])
        return
      }

      if (response.ok && data.message) {
        setMessages([...newMessages, { role: 'assistant', content: data.message }])
      } else {
        console.error('AI Chat API error:', response.status, data.error ?? data)
        setMessages([...newMessages, { role: 'assistant', content: t.error }])
      }
    } catch (error) {
      console.error('AI Chat client error:', error)
      setMessages([...newMessages, { role: 'assistant', content: t.error }])
    } finally {
      setLoading(false)
    }
  }

  const HIDDEN_ROUTES = ['/login', '/signup', '/forgot-password', '/reset-password']
  if (HIDDEN_ROUTES.some(r => pathname === r || pathname?.startsWith(`${r}/`))) return null

  if (!isLoggedIn) return null

  if (!mounted) return null
  if (!position) return null

  const chatPosition = getChatPosition(position)

  return createPortal(
    <>
      <button
        type="button"
        aria-label={isOpen ? 'Close chat' : 'Open AI chat'}
        onMouseDown={handlePointerDown}
        onTouchStart={handlePointerDown}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          width: `${BUTTON_SIZE}px`,
          height: `${BUTTON_SIZE}px`,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff7a45 0%, #e8572a 55%, #c73e1d 100%)',
          color: 'white',
          border: 'none',
          cursor: isDragging ? 'grabbing' : 'grab',
          boxShadow: '0 6px 20px rgba(232,87,42,0.45), inset 0 1px 1px rgba(255,255,255,0.25)',
          zIndex: 10001,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
      >
        {isOpen ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="32" height="32" viewBox="0 0 24 24" fill="white" stroke="none">
            <path d="M12 2.5c.3 2.9 1 5 2.1 6.2 1.2 1.2 3.3 1.9 6.2 2.1-2.9.3-5 1-6.2 2.1-1.2 1.2-1.9 3.3-2.1 6.2-.3-2.9-1-5-2.1-6.2-1.2-1.2-3.3-1.9-6.2-2.1 2.9-.3 5-1 6.2-2.1 1.2-1.2 1.9-3.3 2.1-6.2Z" />
          </svg>
        )}
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed',
          left: `${chatPosition.x}px`,
          top: `${chatPosition.y}px`,
          width: `${CHAT_WIDTH}px`,
          maxWidth: 'calc(100vw - 40px - var(--sal) - var(--sar))',
          height: `min(${CHAT_HEIGHT}px, calc(100vh - 16px - var(--sat) - var(--sab)))`,
          backgroundColor: 'white',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #f0f0f0', padding: '14px 16px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                flexShrink: 0,
                backgroundColor: '#fdf0ea',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="#e8572a" stroke="none">
                  <path d="M12 2.5c.3 2.9 1 5 2.1 6.2 1.2 1.2 3.3 1.9 6.2 2.1-2.9.3-5 1-6.2 2.1-1.2 1.2-1.9 3.3-2.1 6.2-.3-2.9-1-5-2.1-6.2-1.2-1.2-3.3-1.9-6.2-2.1 2.9-.3 5-1 6.2-2.1 1.2-1.2 1.9-3.3 2.1-6.2Z" />
                </svg>
              </div>
              <div>
                <p style={{ color: '#1a1a2e', fontWeight: 'bold', fontSize: '14px', margin: '0 0 2px' }}>{t.title}</p>
                <p style={{ color: '#9b9b9b', fontSize: '11px', margin: 0 }}>{t.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#9b9b9b',
                cursor: 'pointer',
                fontSize: '18px',
                lineHeight: 1,
                padding: '2px 4px',
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '85%',
                  backgroundColor: msg.role === 'user' ? '#e8572a' : '#f8f7f4',
                  color: msg.role === 'user' ? 'white' : '#1a1a2e',
                  borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                  padding: '10px 12px',
                  fontSize: '13px',
                  lineHeight: '1.5',
                }}>
                  {msg.role === 'assistant' ? renderWithLinks(msg.content) : msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ backgroundColor: '#f8f7f4', borderRadius: '12px 12px 12px 4px', padding: '10px 12px', fontSize: '13px', color: '#555' }}>
                  {t.thinking}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={{ padding: '12px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: '8px' }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder={t.placeholder}
              style={{ flex: 1, border: '1px solid #e5e7eb', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none', color: '#1a1a2e' }}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              style={{
                backgroundColor: '#e8572a',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer',
                opacity: loading || !input.trim() ? 0.6 : 1,
              }}
            >
              {t.send}
            </button>
          </div>
        </div>
      )}
    </>,
    document.body
  )
}