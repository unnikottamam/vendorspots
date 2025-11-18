import z from "zod";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
export const profileSchema = z.object({
    vendorName: z.string().min(3, "Vendor Name is required"),
    subTitle: z.string().min(5, "Sub Title is required"),
    description: z.string().optional(),
    website: z.string().optional(),
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    businessAddress: z.string().optional(),
    images: z.custom<File>().array().min(2, "Please provide at least an image of your store").max(5, "You can only upload a maximum of 5 images"),
    banner: z.custom<File>().refine((file) => file, 'Banner image is required').refine(
        (file) => file && ACCEPTED_IMAGE_TYPES.includes(file.type),
        "Only .jpg, .jpeg, and .png formats are supported."
    ),
    logo: z.custom<File>().refine((file) => file, 'Logo is required').refine(
        (file) => file && ACCEPTED_IMAGE_TYPES.includes(file.type),
        "Only .jpg, .jpeg, and .png formats are supported."
    ),
    applicationPdf: z.custom<File>().refine((file) => file, "Application PDF is required").refine(
        (file) => file && file.type === "application/pdf",
        "Only .pdf formats are supported."
    )
});

export const profileExistsSchema = z.object({
    vendorName: z.string().min(3),
    subTitle: z.string().optional(),
    description: z.string().optional(),
    website: z.string().optional(),
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    businessAddress: z.string().optional(),
    applicationPdf: z.custom<File>().refine((file) => file, "Application PDF is required").refine(
        (file) => file && file.type === "application/pdf",
        "Only .pdf formats are supported."
    ).optional().or(z.literal(null)),
    images: z.custom<File>().array().max(5, "You can only upload a maximum of 5 images").optional().or(z.literal(null)),
    banner: z.custom<File>().refine((file) => file, 'Banner image is required').refine(
        (file) => file && ACCEPTED_IMAGE_TYPES.includes(file.type),
        "Only .jpg, .jpeg, and .png formats are supported."
    ).optional().or(z.literal(null)),
    logo: z.custom<File>().refine((file) => file, 'Logo is required').refine(
        (file) => file && ACCEPTED_IMAGE_TYPES.includes(file.type),
        "Only .jpg, .jpeg, and .png formats are supported."
    ).optional().or(z.literal(null))
});