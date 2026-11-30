const LandingLayout = ({
    children
}: {
    children: React.ReactNode;
}) => {
    return(
        // overflow-x-clip hides the decorative glows' overflow without
        // creating a scroll container, so the sticky navbar still works.
        <div className="relative min-h-full overflow-x-clip">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-elevated focus:ring-2 focus:ring-ring"
            >
                Skip to content
            </a>
            {children}
        </div>
    )
}

export default LandingLayout;
