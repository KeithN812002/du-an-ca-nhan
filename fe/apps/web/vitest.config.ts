import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'

// Separate from vite.config.js so tests skip the router code generation and env/git lookups.
export default defineConfig({
    resolve: {
        alias: {
            '@': resolve(__dirname, './src'),
        },
    },
    test: {
        // jsdom provides localStorage/window for the cart store.
        environment: 'jsdom',
        include: ['src/**/*.test.ts'],
    },
})
