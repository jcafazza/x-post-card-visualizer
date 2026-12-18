/**
 * Builds proxied image URLs for scraped media.
 *
 * Absolute origins are pinned to a configured site URL so Host /
 * x-forwarded-* headers cannot be spoofed to mint attacker-controlled
 * absolute URLs. Local/dev without a configured origin keeps relative paths.
 */

export const DEFAULT_PUBLIC_SITE_URL = 'https://x-post-card-visualizer.vercel.app'

/**
 * Resolve the public origin used for absolute `/api/image` URLs.
 * Preference order:
 * 1. PUBLIC_SITE_URL (explicit, preferred)
 * 2. DEFAULT in production (VERCEL_ENV=production)
 * 3. empty → caller should emit a relative URL
 *
 * Spoofable request headers (Host, x-forwarded-*) are intentionally ignored.
 */
export function resolvePublicSiteOrigin(
  env: NodeJS.ProcessEnv = process.env
): string {
  const configured = (env.PUBLIC_SITE_URL || '').trim().replace(/\/$/, '')
  if (configured) return configured

  if (env.VERCEL_ENV === 'production') {
    return DEFAULT_PUBLIC_SITE_URL
  }

  return ''
}

/**
 * Proxy a remote image through `/api/image`.
 * Returns '' for empty input. Leaves already-relative / non-http values as-is.
 */
export function proxyImageUrl(
  url?: string,
  env: NodeJS.ProcessEnv = process.env
): string {
  if (!url) return ''
  // If already proxied/relative or absolute-but-not-http, leave as-is.
  if (url.startsWith('/') || !url.startsWith('http')) return url

  const path = `/api/image?url=${encodeURIComponent(url)}`
  const origin = resolvePublicSiteOrigin(env)
  if (!origin) return path
  return `${origin}${path}`
}

export function proxyImageUrls(
  urls: string[],
  env: NodeJS.ProcessEnv = process.env
): string[] {
  return urls.map((u) => proxyImageUrl(u, env)).filter(Boolean)
}
