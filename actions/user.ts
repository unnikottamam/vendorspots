"use server";

import { getUserByEmail, getUserById } from "@/data/user";
import prisma from "@/prisma/client";
import { createUserSchema, editUserSchema } from "@/validationSchemas/user";
import { Country } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const getExistingUser = async (id: number) => {
    return await prisma.user.findUnique({
        where: {
            id,
        },
    });
}

export const createUser = async (data: z.infer<typeof createUserSchema>) => {
    const validatedFields = createUserSchema.safeParse(data);
    if (!validatedFields.success) return { error: validatedFields.error.format() };

    const { email, password, firstName, lastName, phone, city, state, streetAddress, zip, country } = validatedFields.data;

    const user = await getUserByEmail(email);
    if (user) return { error: 'User already exists' };

    const hashPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({
        data: {
            email,
            phone,
            firstName,
            lastName,
            city,
            state,
            streetAddress,
            zip,
            country: country as Country,
            hashPassword,
            isActive: true,
            isVerified: true,
        }
    });

    return { success: "User created successfully" };
}

export const editUser = async (id: number, data: z.infer<typeof editUserSchema>) => {
    const validatedFields = editUserSchema.safeParse(data);
    if (!validatedFields.success) return { error: validatedFields.error.format() };

    const { firstName, lastName, email, phone, city, state, streetAddress, zip, country } = validatedFields.data;

    const user = await getUserById(id);
    if (!user) return { error: 'User not found' };

    const hashPassword = data.password ? await bcrypt.hash(data.password, 10) : user.hashPassword;
    await prisma.user.update({
        where: {
            id,
        },
        data: {
            email,
            phone,
            firstName,
            lastName,
            city,
            state,
            streetAddress,
            zip,
            country: country as Country,
            hashPassword,
        }
    });

    return { success: "User updated successfully" };
}
