// The newest posts from the diary (blog.jok3r.win), read from its RSS feed.
// Cached for an hour and served stale while it refreshes, so a slow or
// down blog never holds up the homepage. On failure it answers 502 and the
// homepage section falls back to a plain link to the diary.
export interface IBlogPost {
  title: string
  url: string
  date: string // ISO 8601
  summary: string
  tags: string[]
}

const LIMIT = 3

const decode = (s: string) => s
  .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#0*39;|&apos;/g, '\'')
  .replace(/&amp;/g, '&')
  .trim()

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`))
  return m ? decode(m[1]!) : ''
}

const parseFeed = (xml: string): IBlogPost[] =>
  [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => {
      const date = new Date(tag(item!, 'pubDate'))
      return {
        title: tag(item!, 'title'),
        url: tag(item!, 'link'),
        date: Number.isNaN(date.getTime()) ? '' : date.toISOString(),
        // Strip any HTML so the summary is plain text
        summary: tag(item!, 'description').replace(/<[^>]+>/g, '').trim(),
        tags: [...item!.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/g)].map(([, c]) => decode(c!)),
      }
    })
    // Only links back to the blog itself, so a bad feed can't inject other URLs
    .filter(p => p.title && p.url.startsWith('https://blog.jok3r.win/'))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, LIMIT)

export default defineCachedEventHandler(async () => {
  try {
    const xml = await $fetch<string>(useRuntimeConfig().blogFeedUrl, { responseType: 'text', timeout: 5000 })
    return parseFeed(xml)
  }
  catch (error) {
    // Thrown, not returned empty: errors aren't cached, so the next visit tries
    // again (and a stale copy, if there is one, keeps being served meanwhile)
    console.warn('[blog] feed fetch failed:', (error as Error).message)
    throw createError({ statusCode: 502, statusMessage: 'The diary could not be reached' })
  }
}, {
  name: 'blog-posts',
  maxAge: 60 * 60,
  swr: true,
})
