import { MAX_FREE_COUNTS } from "@/constants";
import { Button } from "@/components/ui/button";
import { AuroraBackground } from "@/components/aurora-background";
import { AuthCta } from "./auth-cta";
import { StudioPreview } from "./studio-preview";

export const LandingHero = () => {
    return (
        <section aria-labelledby="hero-heading" className="relative isolate">
            <AuroraBackground />
            <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:pb-24">
                <p className="inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur motion-safe:animate-fade-up">
                    <span aria-hidden className="size-1.5 rounded-full bg-gradient-brand" />
                    Chat · Code · Images · Video · Music
                </p>
                <h1
                    id="hero-heading"
                    className="mx-auto mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl motion-safe:animate-fade-up"
                    style={{ animationDelay: "80ms" }}
                >
                    Create with AI in <span className="text-gradient-brand">every format</span>
                </h1>
                <p
                    className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground text-pretty sm:text-lg motion-safe:animate-fade-up"
                    style={{ animationDelay: "160ms" }}
                >
                    Infini brings conversation, code, image, video and music generation into one focused
                    studio. Start free with {MAX_FREE_COUNTS} generations.
                </p>
                <div
                    className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row motion-safe:animate-fade-up"
                    style={{ animationDelay: "240ms" }}
                >
                    <AuthCta
                        variant="premium"
                        size="lg"
                        className="h-12 w-full rounded-full px-7 sm:w-auto"
                        signedOutLabel="Start creating for free"
                        signedInLabel="Open your dashboard"
                    />
                    <Button asChild variant="outline" size="lg" className="h-12 w-full rounded-full px-7 sm:w-auto">
                        <a href="#how-it-works">See how it works</a>
                    </Button>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">No credit card required.</p>
                <StudioPreview />
            </div>
        </section>
    );
};
