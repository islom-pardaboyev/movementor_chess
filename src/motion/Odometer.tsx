import { useEffect, useState } from 'react'

const seen = new Map<string, string>()
const DIGITS = '0123456789'.split('')

export function Odometer({ id, value }: { id: string; value: string | number }) {
  const text = String(value)
  const [shown, setShown] = useState(() => seen.get(id) ?? text.replace(/\d/g, '0'))
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      seen.set(id, text)
      setShown(text)
    })
    return () => cancelAnimationFrame(frame)
  }, [id, text])
  return (
    <span className="odo">
      <span className="odo-text">{text}</span>
      <span aria-hidden="true">
        {[...shown].map((char, i) => {
          const key = shown.length - i
          if (!DIGITS.includes(char)) return <span key={key}>{char}</span>
          return (
            <span key={key} className="odo-cell">
              <span className="odo-size">{char}</span>
              <span className="odo-col" style={{ translate: `0 ${Number(char) * -10}%` }}>
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
