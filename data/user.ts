import prisma from "@/prisma/client";
import { Role } from "@prisma/client";

export const getAllUsers = async ({ query }: { query: string }) => {
    try {
        const users = await prisma.user.findMany({
            where: {
                OR: [
                    {
                        email: {
                            contains: query,
                        }
                    },
                    {
                        firstName: {
                            contains: query
                        }
                    },
                    {
                        lastName: {
                            contains: query
                        }
                    },
                    {
                        phone: {
                            contains: query
                        }
                    }
                ]
            },
            select: {
                id: true,
                email: true,
                phone: true,
                firstName: true,
                lastName: true,
                company: true,
                streetAddress: true,
                city: true,
                state: true,
                zip: true,
                country: true,
                role: true,
                isActive: true
            }
        });
        return users;
    } catch {
        return null;
    }
}

export const getUserByEmail = async (email: string) => {
    try {
        const user = await prisma.user.findUnique({
            where: { email }
        });
        return user;
    } catch {
        return null;
    }
}

export const getUserById = async (id: number) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id }
        });
        return user;
    } catch {
        return null;
    }
}

export const getProfileByUserId = async (userId: number, role?: Role) => {
    try {
        const profile = await prisma.profile.findUnique({
            where: {
                userId,
                user: {
                    role: role || undefined
                }
            }
        });
        return profile;
    } catch {
        return null;
    }
}

export const getProfileByEmail = async (email: string) => {
    try {
        const user = await getUserByEmail(email);
        if (!user) {
            return null;
        }
        const profile = await getProfileByUserId(user.id);
        return profile;
    } catch {
        return null;
    }
}

export const getProfileByVendorName = async (vendorName: string) => {
    try {
        const profile = await prisma.profile.findUnique({
            where: { vendorName }
        });
        return profile;
    } catch {
        return null;
    }
}