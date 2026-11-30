import { AuroraBackground } from "@/components/aurora-background";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const AuthLayout = ({
    children
}: {
    children:React.ReactNode;
}) => {
    return(
        <div className="relative isolate flex min-h-full flex-col overflow-x-clip">
            <AuroraBackground />
            <header className="flex h-16 items-center justify-between px-4 sm:px-8">
                <Logo />
                <ThemeToggle />
            </header>
            <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
                {children}
            </main>
            <footer className="px-4 pb-8 text-center text-xs text-muted-foreground">
                Chat, code, images, video and music in one AI studio.
            </footer>
        </div>
    )
}

export default AuthLayout;
