import { useEffect, useState } from 'react'

const units = [
  { label: 'Days', seconds: 86400 },
  { label: 'Hours', seconds: 3600 },
  { label: 'Minutes', seconds: 60 },
  { label: 'Seconds', seconds: 1 },
]

export function WeddingCountdown({ target }: { target: string }) {
  const targetTime = Date.parse(target)
  const [now, setNow] = useState(Date.now)
  const remaining = Math.max(0, Math.ceil((targetTime - now) / 1000))

  useEffect(() => {
    if (Date.now() >= targetTime) {
      setNow(Date.now())
      return
    }

    const interval = window.setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)
      if (currentTime >= targetTime) window.clearInterval(interval)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [targetTime])

  if (remaining === 0) return <p>Our wedding day is here!</p>

  return (
    <dl className="wedding-countdown" aria-label="Countdown to the wedding day">
      {units.map(({ label, seconds }, index) => {
        const total = Math.floor(remaining / seconds)
        const value = index === 0 ? total : total % (units[index - 1].seconds / seconds)

        return (
          <div key={label}>
            <dt>{label}</dt>
            <dd><span key={value}>{String(value).padStart(2, '0')}</span></dd>
          </div>
        )
      })}
    </dl>
  )
}
