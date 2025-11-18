"use server";

import { getUserById } from "@/data/user";
import { sendEmailToUser } from "@/lib/emails";
import { defaultEmailSchema } from "@/validationSchemas/email";
import { sendSMSSchema } from "@/validationSchemas/vendor";
import { z } from "zod";
import twilio from 'twilio';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

export const sendEmail = async (data: z.infer<typeof defaultEmailSchema>, userId: number) => {
    const user = await getUserById(userId);
    if (!user) return { error: "User not found" };

    const validatedFields = defaultEmailSchema.safeParse(data);
    if (!validatedFields.success) return { error: validatedFields.error.format() };
    const { content, subject } = validatedFields.data;

    await sendEmailToUser(user.email, content, subject);
    return { success: "Email sent successfully" };
}

export const sendSMS = async (data: z.infer<typeof sendSMSSchema>, userId: number) => {
    const user = await getUserById(userId);
    if (!user) return { error: "User not found" };

    const phoneNumber = parsePhoneNumberFromString(user.phone);
    if (!phoneNumber || !phoneNumber.isValid()) {
        return { error: "Invalid phone number" };
    }

    const validatedFields = sendSMSSchema.safeParse(data);
    if (!validatedFields.success) return { error: validatedFields.error.format() };
    const { content } = validatedFields.data;

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const client = twilio(accountSid, authToken);

    try {
        await client.messages.create({
            body: content,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber.number
        });
        return { success: "SMS sent successfully" };
    } catch (error) {
        return { error: "Failed to send SMS" };
    }
}