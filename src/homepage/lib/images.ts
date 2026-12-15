import { workImages } from './imageMeta'

// 1x1 valid AVIF probe to pick the exact format <picture> will choose when prefetching.
const AVIF_PROBE =
  'data:image/avif;base64,AAAAHGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZgAAAOptZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAAA5waXRtAAAAAAABAAAAImlsb2MAAAAAREAAAQABAAAAAAEOAAEAAAAAAAAAFQAAACNpaW5mAAAAAAABAAAAFWluZmUCAAAAAAEAAGF2MDEAAAAAamlwcnAAAABLaXBjbwAAABNjb2xybmNseAACAAIABoAAAAAMYXYxQ4EADAAAAAAUaXNwZQAAAAAAAAABAAAAAQAAABBwaXhpAAAAAAMICAgAAAAXaXBtYQAAAAAAAAABAAEEgYIDhAAAAB1tZGF0EgAKBRgABgQgMgofkD///8QAAK/u'

let avifSupported: boolean | null = null
let avifPromise: Promise<boolean> | null = null

export function checkAvif(): Promise<boolean> {
  if (avifSupported !== null) return Promise.resolve(avifSupported)
  if (avifPromise) return avifPromise
  avifPromise = new Promise<boolean>((resolve) => {
    const img = new Image()
    img.onload = () => {
      avifSupported = img.width > 0
      resolve(avifSupported)
    }
    img.onerror = () => {
      avifSupported = false
      resolve(false)
    }
    img.src = AVIF_PROBE
  })
  return avifPromise
}

export function workSrcSet(id: string, format: 'avif' | 'webp'): string | undefined {
  const meta = workImages[id]
  if (!meta) return undefined
  if (format === 'avif') {
    if (!meta.avif && !meta.smAvif) return undefined
    const parts: string[] = []
    if (meta.smAvif) parts.push(`/work/${id}-640.avif 640w`)
    if (meta.avif) parts.push(`/work/${id}.avif ${meta.w}w`)
    return parts.join(', ')
  }
  const parts: string[] = []
  if (meta.sm) parts.push(`/work/${id}-640.webp 640w`)
  parts.push(`/work/${id}.webp ${meta.w}w`)
  return parts.join(', ')
}

export function workUrl(id: string, variant: 'sm' | 'full', useAvif: boolean): string {
  const meta = workImages[id]
  if (!meta) return `/work/${id}.webp`
  if (variant === 'sm' && meta.sm) {
    return useAvif && meta.smAvif ? `/work/${id}-640.avif` : `/work/${id}-640.webp`
  }
  return useAvif && meta.avif ? `/work/${id}.avif` : `/work/${id}.webp`
}

type Connection = { saveData?: boolean; effectiveType?: string }

function isConstrained(): boolean {
  const conn = (navigator as Navigator & { connection?: Connection }).connection
  if (!conn) return false
  return Boolean(conn.saveData) || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g'
}

const decoded = new Set<string>()
const inflight = new Map<string, Promise<string>>()

export async function prefetchWork(
  id: string,
  variant: 'sm' | 'full' = 'sm',
  priority: 'high' | 'low' = 'low',
): Promise<string | null> {
  if (priority === 'low' && isConstrained()) return null
  const useAvif = await checkAvif()
  const url = workUrl(id, variant, useAvif)
  if (decoded.has(url)) return url
  const existing = inflight.get(url)
  if (existing) return existing
  const task = new Promise<string>((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    if ('fetchPriority' in img) {
      ;(img as HTMLImageElement & { fetchPriority: string }).fetchPriority = priority
    }
    const finish = () => {
      decoded.add(url)
      inflight.delete(url)
      resolve(url)
    }
    img.src = url
    if (typeof img.decode === 'function') {
      img.decode().then(finish, finish)
    } else {
      img.onload = finish
      img.onerror = finish
    }
  })
  inflight.set(url, task)
  return task
}

export function isWorkDecoded(id: string, variant: 'sm' | 'full' = 'sm'): boolean {
  const meta = workImages[id]
  if (!meta) return false
  const avif = workUrl(id, variant, true)
  const webp = workUrl(id, variant, false)
  return decoded.has(avif) || decoded.has(webp)
}

export function prefetchAsset(url: string): void {
  if (isConstrained() || decoded.has(url) || inflight.has(url)) return
  const task = new Promise<string>((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    const finish = () => {
      decoded.add(url)
      inflight.delete(url)
      resolve(url)
    }
    img.src = url
    img.decode?.().then(finish, finish)
  })
  inflight.set(url, task)
}

type IdleHandle = number
const scheduleIdle: (cb: () => void) => IdleHandle =
  typeof window !== 'undefined' && 'requestIdleCallback' in window
    ? (cb) => (window as Window & { requestIdleCallback: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(cb, { timeout: 1500 })
    : (cb) => window.setTimeout(cb, 120)

const cancelIdle: (id: IdleHandle) => void =
  typeof window !== 'undefined' && 'cancelIdleCallback' in window
    ? (id) => (window as Window & { cancelIdleCallback: (h: number) => void }).cancelIdleCallback(id)
    : (id) => window.clearTimeout(id)

export function warmWorkList(ids: string[], variant: 'sm' | 'full' = 'sm'): () => void {
  if (isConstrained()) return () => {}
  let cancelled = false
  let handle: IdleHandle | 0 = 0
  const queue = [...ids]
  const next = () => {
    if (cancelled || queue.length === 0) return
    const id = queue.shift()!
    prefetchWork(id, variant, 'low').finally(() => {
      if (!cancelled && queue.length > 0) handle = scheduleIdle(next)
    })
  }
  handle = scheduleIdle(next)
  return () => {
    cancelled = true
    if (handle) cancelIdle(handle)
  }
}
