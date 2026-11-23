import { clerkMiddleware } from "@clerk/nextjs/server";

// Next 16 runs this file as the request proxy (formerly middleware.ts).
// clerkMiddleware() only attaches the auth state to each request. Access is
// checked next to the resources themselves, as Clerk recommends: auth.protect()
// in the dashboard layout and server pages, and auth() in every API route.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
    // Always run for Clerk's frontend API routes
    "/__clerk/(.*)",
  ],
};
