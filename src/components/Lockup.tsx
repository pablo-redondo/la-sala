import type { CSSProperties } from 'react'
import { lockup } from '@/lib/lockup'

type Props = { text: string; as?: 'h1' | 'h2' | 'p'; maxHeight?: number; className?: string }

export default function Lockup({ text, as: Tag = 'h1', maxHeight, className = '' }: Props) {
  return (
    <div className={`lockup-box ${className}`}>
      <Tag className="lockup" aria-label={text}>
        {lockup(text, maxHeight).map((line, i) => (
          <span key={i} aria-hidden className="lockup-line"
            style={{ '--s': line.size, fontStretch: `${line.stretch}%`, '--i': i } as CSSProperties}>
            {line.text}
          </span>
        ))}
      </Tag>
    </div>
  )
}
