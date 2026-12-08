import type { UserProfile } from '@/types'

const HASH_PREFIX = '#p='

function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  bytes.forEach((b) => {
    bin += String.fromCharCode(b)
  })
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value: string): Uint8Array {
  const b64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

/** Encode a profile into a URL hash fragment: `#p=<base64url(json)>`. */
export function encodeProfile(profile: UserProfile): string {
  const json = JSON.stringify(profile)
  return HASH_PREFIX + toBase64Url(new TextEncoder().encode(json))
}

/** Decode a URL hash fragment back into a profile, or null if invalid. */
export function decodeProfile(hash: string): UserProfile | null {
  try {
    if (!hash.startsWith(HASH_PREFIX)) return null
    const json = new TextDecoder().decode(fromBase64Url(hash.slice(HASH_PREFIX.length)))
    const profile = JSON.parse(json) as UserProfile
    if (!profile || typeof profile !== 'object' || !profile.waecGrades) return null
    return profile
  } catch {
    return null
  }
}

/** Full shareable URL for the results page. */
export function buildShareUrl(profile: UserProfile): string {
  return `${window.location.origin}/results${encodeProfile(profile)}`
}

/** WhatsApp share URL with a pre-filled message. */
export function buildWhatsAppUrl(profile: UserProfile, courseCount: number): string {
  const url = buildShareUrl(profile)
  const text = `🎓 My Nigerian Career Compass results: ${courseCount} course matches.\nSee them here: ${url}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
