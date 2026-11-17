import { describe, expect, it } from 'vitest'
import { resolveVideoEmbed } from './video-embed'

describe('resolveVideoEmbed', () => {
    it.each([
        ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ'],
        ['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ'],
        ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ'],
        ['https://vimeo.com/123456', 'https://player.vimeo.com/video/123456'],
        ['https://player.vimeo.com/video/123456', 'https://player.vimeo.com/video/123456'],
    ])('embeds %s', (input, embedUrl) => {
        expect(resolveVideoEmbed(input)).toEqual({ kind: 'embed', url: embedUrl })
    })

    it('falls back to a plain link for other http(s) hosts and unrecognised video ids', () => {
        expect(resolveVideoEmbed('https://cdn.example.com/lesson.mp4')).toEqual({
            kind: 'link',
            url: 'https://cdn.example.com/lesson.mp4',
        })
        expect(resolveVideoEmbed('https://www.youtube.com/watch?v=<bad>')?.kind).toBe('link')
    })

    it.each([
        'javascript:alert(1)',
        'data:text/html,<script>',
        'ftp://example.com/a.mp4',
        'not a url',
        '',
        null,
        undefined,
    ])('rejects %s', input => {
        expect(resolveVideoEmbed(input)).toBeNull()
    })
})
