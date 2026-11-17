/**
 * Decorative storefront background: a warm-to-cool wash, soft Pokéball-coloured glows and a faint
 * dot grid that fades out below the fold. Fixed to the viewport so it stays put while content scrolls.
 */
export function StoreBackdrop() {
    return (
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
            <div className="absolute inset-0 bg-gradient-to-b from-amber-50 via-background to-sky-50 dark:from-amber-950/30 dark:to-sky-950/30" />
            <div className="absolute -left-40 -top-40 size-[32rem] rounded-full bg-red-300/40 blur-3xl dark:bg-red-500/10" />
            <div className="absolute -right-32 top-24 size-[28rem] rounded-full bg-amber-300/40 blur-3xl dark:bg-amber-500/10" />
            <div className="absolute -bottom-48 left-1/3 size-[36rem] rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-500/10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle,rgb(0_0_0/0.09)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)] dark:bg-[radial-gradient(circle,rgb(255_255_255/0.06)_1px,transparent_1px)]" />
        </div>
    )
}
