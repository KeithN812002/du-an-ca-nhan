export interface VideoEmbed {
    /** `embed` can be rendered in an iframe; `link` can only be opened in a new tab. */
    kind: 'embed' | 'link'
    url: string
}

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'])
const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'])
const YOUTUBE_ID = /^[\w-]{6,20}$/
const VIMEO_ID = /^\d+$/

const youtubeEmbed = (id: string | undefined | null): VideoEmbed | null =>
    id && YOUTUBE_ID.test(id) ? { kind: 'embed', url: `https://www.youtube.com/embed/${id}` } : null

const vimeoEmbed = (id: string | undefined): VideoEmbed | null =>
    id && VIMEO_ID.test(id) ? { kind: 'embed', url: `https://player.vimeo.com/video/${id}` } : null

/**
 * Converts a lesson video URL into something safe to show: an iframe `src` for YouTube/Vimeo
 * (watch?v=, youtu.be, shorts, embed, vimeo.com/ID, player.vimeo.com/video/ID) or, for any other
 * http(s) URL, a plain link. Non-http(s) or unparsable input returns `null`, so a stored
 * `javascript:` URL can never reach an `href`/`src`.
 */
export const resolveVideoEmbed = (rawUrl: string | null | undefined): VideoEmbed | null => {
    if (!rawUrl) return null

    let url: URL
    try {
        url = new URL(rawUrl.trim())
    } catch {
        return null
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

    const host = url.hostname.toLowerCase()
    const segments = url.pathname.split('/').filter(Boolean)

    if (host === 'youtu.be') {
        return youtubeEmbed(segments[0]) ?? { kind: 'link', url: url.toString() }
    }

    if (YOUTUBE_HOSTS.has(host)) {
        const [first, second] = segments
        const id =
            first === 'watch'
                ? url.searchParams.get('v')
                : ['embed', 'shorts', 'live', 'v'].includes(first)
                  ? second
                  : null
        return youtubeEmbed(id) ?? { kind: 'link', url: url.toString() }
    }

    if (VIMEO_HOSTS.has(host)) {
        const id = host === 'player.vimeo.com' ? segments[1] : segments.find(s => VIMEO_ID.test(s))
        return vimeoEmbed(id) ?? { kind: 'link', url: url.toString() }
    }

    return { kind: 'link', url: url.toString() }
}
