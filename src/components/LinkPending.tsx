'use client'

import { useLinkStatus } from 'next/link'

/** Va dentro de un Link: una luz que lo recorre mientras llega la página. */
export default function LinkPending() {
  const { pending } = useLinkStatus()
  return <span aria-hidden className={`link-pending${pending ? ' is-pending' : ''}`} />
}
