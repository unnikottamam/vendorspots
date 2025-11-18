import { ProductCategory } from "@prisma/client";
import z from "zod";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];

export const productSchema = z.object({
    name: z.string().min(3, "Product Name is required"),
    description: z.string().min(10, "Description is required"),
    category: z.string().min(2, "Please select a category").transform((value) => value.toUpperCase() as ProductCategory),
    marketPrice: z.string().min(1, "Price is required"),
    vendorSpecialPrice: z.string().optional(),
    onlinePrice: z.string().optional(),
    images: z.custom<File>().array().min(1, "Please provide at least an image of the product").max(2, "You can only upload a maximum of 2 images"),
    thumbnail: z.custom<File>().refine((file) => file, 'Thumbnail is required').refine(
        (file) => file && ACCEPTED_IMAGE_TYPES.includes(file.type),
        "Only .jpg, .jpeg, and .png formats are supported."
    )
});