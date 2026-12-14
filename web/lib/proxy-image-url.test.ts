import { describe, it, expect } from 'vitest'
import {
  proxyImageUrl,
  resolvePublicSiteOrigin,
  DEFAULT_PUBLIC_SITE_URL,
} from './proxy-image-url'

const SAMPLE =
  'https://pbs.twimg.com/profile_images/1661201415899951105/azNjKOSH_400x400.jpg'

type Env = NodeJS.ProcessEnv

describe('resolvePublicSiteOrigin', () => {
  it('prefers PUBLIC_SITE_URL over production default', () => {
    expect(
      resolvePublicSiteOrigin({
        NODE_ENV: 'production',
        PUBLIC_SITE_URL: 'https://custom.example.com/',
        VERCEL_ENV: 'production',
        VERCEL_URL: 'spoofed.vercel.app',
      } as Env)
    ).toBe('https://custom.example.com')
  })

  it('uses production default when PUBLIC_SITE_URL is unset', () => {
    expect(
      resolvePublicSiteOrigin({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        VERCEL_URL: 'x-post-card-visualizer-bzjtuj4fn.vercel.app',
      } as Env)
    ).toBe(DEFAULT_PUBLIC_SITE_URL)
  })

  it('returns empty for local/dev so callers emit relative URLs', () => {
    expect(resolvePublicSiteOrigin({ NODE_ENV: 'development' } as Env)).toBe('')
    expect(
      resolvePublicSiteOrigin({
        NODE_ENV: 'production',
        VERCEL_ENV: 'preview',
        VERCEL_URL: 'preview.vercel.app',
      } as Env)
    ).toBe('')
  })
})

describe('proxyImageUrl', () => {
  it('returns relative URL when no origin is configured (local)', () => {
    const out = proxyImageUrl(SAMPLE, { NODE_ENV: 'development' } as Env)
    expect(out).toBe(`/api/image?url=${encodeURIComponent(SAMPLE)}`)
    expect(out.startsWith('/')).toBe(true)
  })

  it('uses PUBLIC_SITE_URL when set', () => {
    const out = proxyImageUrl(SAMPLE, {
      NODE_ENV: 'development',
      PUBLIC_SITE_URL: 'https://embeds.example.com',
    } as Env)
    expect(out).toBe(
      `https://embeds.example.com/api/image?url=${encodeURIComponent(SAMPLE)}`
    )
  })

  it('uses production default when PUBLIC_SITE_URL unset in production', () => {
    const out = proxyImageUrl(SAMPLE, {
      NODE_ENV: 'production',
      VERCEL_ENV: 'production',
    } as Env)
    expect(out).toBe(
      `${DEFAULT_PUBLIC_SITE_URL}/api/image?url=${encodeURIComponent(SAMPLE)}`
    )
  })

  it('ignores spoofable Host / VERCEL_URL values (no request header path)', () => {
    // Even if an attacker-controlled Host would previously win, origin is
    // resolved only from env. Callers no longer pass request headers.
    const out = proxyImageUrl(SAMPLE, {
      NODE_ENV: 'production',
      VERCEL_ENV: 'production',
      VERCEL_URL: 'evil.example',
      PUBLIC_SITE_URL: '',
    } as Env)
    expect(out).toContain(DEFAULT_PUBLIC_SITE_URL)
    expect(out).not.toContain('evil.example')
  })

  it('returns empty string for falsy input', () => {
    expect(proxyImageUrl(undefined)).toBe('')
    expect(proxyImageUrl('')).toBe('')
  })

  it('leaves already-relative paths alone', () => {
    expect(proxyImageUrl('/api/image?url=https%3A%2F%2Fexample.com')).toBe(
      '/api/image?url=https%3A%2F%2Fexample.com'
    )
  })
})
