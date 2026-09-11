"use client"

import { useEffect, useRef, useState } from "react"

const nf = new Intl.NumberFormat("pt-BR")

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/** Contador que sobe do zero até o valor com easing suave, sem dependências externas. */
export function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)
  const duration = 1100 // ms

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced) {
      setDisplay(value)
      return
    }

    startRef.current = null

    function step(ts: number) {
      if (startRef.current === null) startRef.current = ts
      const elapsed = ts - startRef.current
      const progress = Math.min(elapsed / duration, 1)
      setDisplay(Math.round(easeOut(progress) * value))
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step)
      }
    }

    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [value])

  return <span>{nf.format(display)}</span>
}
