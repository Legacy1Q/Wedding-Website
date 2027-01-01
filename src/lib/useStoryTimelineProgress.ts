import { useEffect, useRef } from 'react'

export function useStoryTimelineProgress<T extends HTMLElement>() {
  const timeline = useRef<T>(null)

  useEffect(() => {
    const journey = timeline.current
    if (!journey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const bounds = journey.getBoundingClientRect()
        const progress = Math.min(1, Math.max(0, (window.innerHeight * .72 - bounds.top) / bounds.height))
        journey.style.setProperty('--timeline-progress', String(progress))
      })
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule)
    resize?.observe(journey)
    schedule()
    return () => {
      resize?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return timeline
}
