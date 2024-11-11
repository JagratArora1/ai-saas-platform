import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher(['/','/sign-in(.*)', '/sign-up(.*)',"/api/webhook"])

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}


// import { clerkMiddleware,createRouteMatcher } from '@clerk/nextjs/server'

// const isProtectedRoute = createRouteMatcher([
//   '/' // Add any additional routes here
// ]);// Update clerkMiddleware to manually protect routes

// export default clerkMiddleware((auth, req) => {
//   if (isProtectedRoute(req)) {
//     auth.protect(); // Protect the route if it matches the defined criteria
//   }
// });

// // export default clerkMiddleware({
// //   ignoredRoutes : ["/"],
// // });

// export const config = {
//   matcher: [
//     // Skip Next.js internals and all static files, unless found in search params
//     '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
//     // Always run for API routes
//     '/(api|trpc)(.*)',
//   ],
// }



// import { clerkMiddleware } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";

// const publicPaths = ["/", "/public-route"]; // Define your public routes here

// function isPublic(pathname: string) {
//   return publicPaths.includes(pathname);
// }

// import { NextRequest } from "next/server";

// export default clerkMiddleware((auth, req: NextRequest) => {
//   if (isPublic(req.nextUrl.pathname)) {
//     return NextResponse.next();
//   }

//   auth.protect(); // Protect the route if it matches the defined criteria
// });

// export const config = {
//   matcher: "/((?!_next).*)", // Apply ClerkMiddleware to all routes except static files
// };
