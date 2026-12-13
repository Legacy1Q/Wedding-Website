import { useEffect, useRef, useState } from 'react'

type Turnstile = {
  render(container: HTMLElement, options: {
    sitekey: string
    action: string
    size: 'flexible'
    callback: (token: string) => void
    'expired-callback': () => void
    'error-callback': () => void
  }): string
  remove(id: string): void
}

let scriptLoad: Promise<Turnstile> | undefined
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()

function loadTurnstile() {
  const browser = window as Window & { turnstile?: Turnstile }
  if (browser.turnstile) return Promise.resolve(browser.turnstile)
  scriptLoad ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => browser.turnstile ? resolve(browser.turnstile) : reject(new Error('Bot check unavailable.'))
    script.onerror = () => {
      script.remove()
      reject(new Error('Bot check unavailable.'))
    }
    document.head.append(script)
  }).catch((error: unknown) => {
    scriptLoad = undefined
    throw error
  })
  return scriptLoad
}

export function TurnstileChallenge({ onToken }: { onToken: (token: string | null) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!siteKey) return
    let active = true
    let widget: { instance: Turnstile; id: string } | undefined

    void loadTurnstile().then((instance) => {
      if (!active || !container.current) return
      const id = instance.render(container.current, {
        sitekey: siteKey,
        action: 'wedding_rsvp',
        size: 'flexible',
        callback: (token) => {
          if (!active) return
          setMessage('')
          onToken(token)
        },
        'expired-callback': () => {
          if (!active) return
          onToken(null)
          setMessage('The bot check expired. Try again.')
        },
        'error-callback': () => {
          if (!active) return
          onToken(null)
          setMessage('The bot check could not load. Try again.')
        },
      })
      widget = { instance, id }
    }).catch(() => {
      if (active) setMessage('The bot check could not load. Try again.')
    })

    return () => {
      active = false
      if (widget) widget.instance.remove(widget.id)
    }
  }, [attempt, onToken])

  if (!siteKey) return <p role="alert">The RSVP bot check is not configured.</p>

  return (
    <div className="rsvp-bot-check">
      <div ref={container} />
      {message && (
        <>
          <p role="status">{message}</p>
          <button type="button" onClick={() => {
            onToken(null)
            setMessage('')
            setAttempt((previous) => previous + 1)
          }}>Retry bot check</button>
        </>
      )}
    </div>
  )
}
