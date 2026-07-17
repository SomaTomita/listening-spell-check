import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import router from './routes.ts'

// Reads the real assets/sentences/sentences.json — run vitest from the repo root
// (same process.cwd() assumption as /api/words). Importing routes.ts also imports
// db.ts (opens data.sqlite); harmless here since this suite only performs GETs.
const app = express().use('/api', router)

describe('GET /api/sentences', () => {
  it('returns validated sentence data', async () => {
    const res = await request(app).get('/api/sentences')
    expect(res.status).toBe(200)
    expect(res.body.data.version).toBe(1)
    expect(res.body.data.sets.length).toBeGreaterThan(0)
    const passages = res.body.data.sets.flatMap((s: { passages: unknown[] }) => s.passages)
    expect(passages.length).toBeGreaterThan(0)
  })
})
