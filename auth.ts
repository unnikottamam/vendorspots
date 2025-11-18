import NextAuth from "next-auth";
import authConfig from "./auth.config";
import { getUserByEmail, getUserById } from "./data/user";
import credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const {
    handlers: { GET, POST },
    auth,
    signIn,
    signOut,
    unstable_update,
} = NextAuth({
    ...authConfig,
    providers: [
        credentials({
            async authorize(credentials) {
                if (!credentials?.email || !credentials.password) {
                    return null;
                }

                const user = await getUserByEmail(credentials.email as string);
                if (!user || !user.hashPassword) return null;

                const passwordsMatch = await bcrypt.compare(
                    credentials.password as string,
                    user.hashPassword!
                );
                return passwordsMatch ? {
                    ...user,
                    id: String(user.id)
                } : null;
            }
        })
    ]
})