import type { NextAuthConfig } from "next-auth"
import { getProfileByUserId, getUserById } from "./data/user";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/prisma/client";

export default {
    providers: [],
    callbacks: {
        async signIn({ user }) {
            const existingUser = await getUserById(Number(user.id));
            if (!existingUser?.isVerified || !existingUser?.isActive) {
                return false;
            }
            return true;
        },
        async session({ token, session }) {
            if (token.sub && session.user) {
                session.user.id = token.sub;
            }
            if (token.role && session.user) {
                session.user.role = token.role;
            }
            session.user.hasProfile = !!token.hasProfile;
            session.user.vendorName = token.vendorName ? token.vendorName.toString() : null;
            return session;
        },
        async jwt({ token, session, trigger }) {
            if (!token.sub) return token;
            const existingUser = await getUserById(Number(token.sub));
            if (!existingUser) return token;
            const hasUserProfile = await getProfileByUserId(existingUser.id);
            token.hasProfile = !!hasUserProfile;
            token.role = existingUser.role;
            if (hasUserProfile) {
                token.vendorName = hasUserProfile.vendorName;
            }
            if (trigger === "update" && session) {
                token = { ...token, user: session }
                return token;
            };
            return token;
        }
    },
    adapter: PrismaAdapter(prisma),
    session: {
        strategy: 'jwt'
    }
} satisfies NextAuthConfig