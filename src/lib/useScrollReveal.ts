import { useEffect, useRef } from 'react'

export function useScrollReveal(selector: string, revealedClass: string) {
  const section = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add(revealedClass)
        observer.unobserve(target)
      }
    }, { threshold: 0.12 })

    section.current?.querySelectorAll(selector).forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [selector, revealedClass])

  return section
}
