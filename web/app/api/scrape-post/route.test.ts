import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

function postRequest(body: BodyInit | null, init?: RequestInit) {
  return new NextRequest('http://localhost/api/scrape-post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    body: body ?? undefined,
  })
}

describe('POST /api/scrape-post', () => {
  it('returns 400 Invalid JSON body for malformed JSON (not 500)', async () => {
    const res = await POST(postRequest('{not-json'))
    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual({ error: 'Invalid JSON body' })
  })

  it('returns 400 URL required when url is missing', async () => {
    const res = await POST(postRequest(JSON.stringify({})))
    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual({ error: 'URL required' })
  })
})
