import z from "zod";

export const sendSMSSchema = z.object({
    content: z.string().min(10, "Message must have at least 10 characters")
});