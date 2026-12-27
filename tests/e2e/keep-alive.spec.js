// The daily job that keeps the database from being paused.
import http from 'node:http'
import { test, expect } from '@playwright/test'
import handler from '../../api/keep-alive.js'

const run = async () => {
    const result = {}
    const response = {
        status: (code) => ((result.code = code), response),
        json: (body) => (result.body = body),
    }
    await handler({}, response)
    return result
}

test('asks the database once and reports whether it answered', async () => {
    const seen = []
    let status = 200
    const server = http.createServer((req, res) => {
        seen.push({ url: req.url, key: req.headers.apikey })
        res.writeHead(status).end('[]')
    })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    process.env.VITE_SUPABASE_URL = `http://127.0.0.1:${server.address().port}`
    process.env.VITE_SUPABASE_ANON_KEY = 'test-key'

    expect(await run()).toEqual({ code: 200, body: { ok: true, status: 200 } })
    expect(seen).toEqual([{ url: '/rest/v1/families?select=id&limit=1', key: 'test-key' }])

    status = 540
    expect(await run()).toEqual({ code: 502, body: { ok: false, status: 540 } })
    server.close()
    server.closeAllConnections()
    expect(await run()).toEqual({ code: 502, body: { ok: false } })
})
