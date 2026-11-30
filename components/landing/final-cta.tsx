import { MAX_FREE_COUNTS } from "@/constants";
import { AuthCta } from "./auth-cta";

export const FinalCta = () => {
    return (
        <section aria-labelledby="cta-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-brand px-6 py-14 text-center text-white shadow-glow sm:px-12 sm:py-20">
                <div aria-hidden className="absolute inset-0 -z-10 bg-grid opacity-30 [--grid-line:rgb(255_255_255/0.12)]" />
                <div
                    aria-hidden
                    className="absolute -top-24 left-1/2 -z-10 size-96 -translate-x-1/2 rounded-full bg-white/15 blur-3xl"
                />
                <h2 id="cta-heading" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    Ready to make something?
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base text-white text-pretty sm:text-lg">
                    Your first {MAX_FREE_COUNTS} generations are free. No credit card required.
                </p>
                <div className="mt-8 flex justify-center">
                    <AuthCta
                        size="lg"
                        className="h-12 rounded-full bg-white px-7 text-brand-1 shadow-lg hover:bg-white/90"
                        signedOutLabel="Create your free account"
                        signedInLabel="Open your dashboard"
                    />
                </div>
            </div>
        </section>
    );
};
