import authConfig from "@/auth.config";
import { NextRequest } from 'next/server';
import NextAuth, { Session } from "next-auth";
import {
    DEFAULT_LOGIN_REDIRECT,
    FIRST_LOGIN_REDIRECT,
    apiAuthPrefix,
    publicApiRoutes,
    authRoutes,
    publicRoutes,
    salesRoutes,
} from "@/routes";

export const { auth } = NextAuth(authConfig)

export default auth((req: NextRequest & { auth: Session | null }): Response | void => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
    const isPublicApiRoute = publicApiRoutes.includes(nextUrl.pathname);
    const isPublicRoute = publicRoutes.includes(nextUrl.pathname);
    const isAuthRoute = authRoutes.includes(nextUrl.pathname);
    const isSalesRoute = salesRoutes.includes(nextUrl.pathname);

    const hasProfile = isLoggedIn ? req.auth?.user?.hasProfile : false;
    const isAdmin = isLoggedIn ? req.auth?.user?.role === "ADMIN" : false;
    const isSalesPerson = isLoggedIn ? req.auth?.user?.role === "SALESPERSON" : false;

    if (isApiAuthRoute || isPublicApiRoute) {
        return;
    }
    if (isAuthRoute) {
        if (isLoggedIn) {
            if (!hasProfile) {
                if (nextUrl.pathname !== FIRST_LOGIN_REDIRECT) {
                    return Response.redirect(new URL(FIRST_LOGIN_REDIRECT, nextUrl));
                }
            }
            return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
        }
        return;
    }
    if (!isLoggedIn && !isPublicRoute) {
        return Response.redirect(new URL("/login", nextUrl));
    }
    if (!hasProfile) {
        if (nextUrl.pathname !== FIRST_LOGIN_REDIRECT) {
            return Response.redirect(new URL(FIRST_LOGIN_REDIRECT, nextUrl));
        }
    }
    if (isSalesRoute && !isAdmin && !isSalesPerson) {
        return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
    }
    return;
})

export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
}