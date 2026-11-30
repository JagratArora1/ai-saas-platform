import { UserButton } from "@clerk/nextjs";
import MobileSidebar from "./mobile-sidebar";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UsageChip } from "./usage-chip";

interface NavbarProps {
  apiLimitCount: number;
  isPro: boolean;
}

const Navbar = ({ apiLimitCount, isPro }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
      <MobileSidebar isPro={isPro} apiLimitCount={apiLimitCount}/>
      <Logo href="/dashboard" className="md:hidden" />
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <UsageChip isPro={isPro} apiLimitCount={apiLimitCount} className="md:hidden" />
        <ThemeToggle />
        <div className="flex size-10 items-center justify-center">
          <UserButton afterSwitchSessionUrl="/" />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
