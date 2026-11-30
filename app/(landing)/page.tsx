import { LandingNavbar } from "@/components/landing/navbar";
import { LandingHero } from "@/components/landing/hero";
import { ToolsSection } from "@/components/landing/tools-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/footer";

const LandingPage = () => {
    return (
        <>
            <LandingNavbar />
            <main id="main-content" tabIndex={-1} className="outline-hidden">
                <LandingHero />
                <ToolsSection />
                <HowItWorks />
                <Pricing />
                <Faq />
                <FinalCta />
            </main>
            <LandingFooter />
        </>
    );
}

export default LandingPage;
