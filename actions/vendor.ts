"use server";
import prisma from "@/prisma/client";

export const getExistingVendor = async (id: number) => {
    return await prisma.user.findUnique({
        where: {
            id,
        },
    });
}

export const setVendorApproval = async (id: number, approved: boolean) => {
    return await prisma.profile.update({
        where: {
            id,
        },
        data: {
            approved
        }
    });
}