// Run once a day by Vercel Cron (vercel.json), so the free Supabase project is not paused
// for being idle. It has no login, so row security returns an empty list: no data is exposed.
export default async function handler(request, response) {
    const url = process.env.VITE_SUPABASE_URL
    const key = process.env.VITE_SUPABASE_ANON_KEY
    try {
        const reply = await fetch(`${url}/rest/v1/families?select=id&limit=1`, {
            headers: { apikey: key, Authorization: `Bearer ${key}` },
            signal: AbortSignal.timeout(8000),
        })
        // A failing status shows up as a failed run in Vercel's cron logs.
        response.status(reply.ok ? 200 : 502).json({ ok: reply.ok, status: reply.status })
    } catch {
        response.status(502).json({ ok: false })
    }
}
