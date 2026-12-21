const formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSfXEPKrb2l5yI6gXkkX9qtwHtAaDql4LPNx9y8hAhRJda-g2Q/formResponse?hl=en'
const fields = ['entry.1449568782', 'entry.1313920087', 'entry.365268074', 'entry.1771649269']

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  const entries = req.body
  if (!Array.isArray(entries) || entries.length > 8 || entries.some(pair =>
    !Array.isArray(pair) || pair.length !== 2 || !fields.includes(pair[0]) ||
    typeof pair[1] !== 'string' || pair[1].length > 500
  )) return res.status(400).end()
  const data = new URLSearchParams(entries)
  if (fields.some(field => !data.get(field)?.trim()) || !/^\d+$/.test(data.get(fields[2]))) return res.status(400).end()
  try {
    const result = await fetch(formUrl, { method: 'POST', body: data, signal: AbortSignal.timeout(10000) })
    const confirmed = result.ok && /Your response has been recorded/i.test(await result.text())
    return res.status(confirmed ? 200 : 502).json({ confirmed })
  } catch {
    return res.status(502).json({ confirmed: false })
  }
}
