"use server";

import prisma from "@/prisma/client";
import { auth } from "@/auth"
import { deleteDuplicateImages, insertImageModuleOnly, uploadImagesOnly } from "./images";
import { createFormDataObject } from "@/lib/utility";
import { productSchema } from "@/validationSchemas/product";
import axios from "axios";

export const createProduct = async (formData: FormData) => {
    const session = await auth();
    if (!session) return { error: "You are not authorized to perform this action" };

    const formDataObject = await createFormDataObject(formData);
    const validatedFields = productSchema.safeParse(formDataObject);
    if (!validatedFields.success) return { error: validatedFields.error.format() };

    const { name, description, marketPrice, onlinePrice, vendorSpecialPrice, category, images, thumbnail } = validatedFields.data;

    const product = await prisma.product.create({
        data: {
            name,
            description,
            marketPrice: parseFloat(marketPrice),
            onlinePrice: onlinePrice ? parseFloat(onlinePrice) : null,
            vendorSpecialPrice: vendorSpecialPrice ? parseFloat(vendorSpecialPrice) : null,
            category,
            userId: Number(session.user?.id),
            wooId: 0,
            slug: ''
        }
    });

    images.push(thumbnail);
    const uploadedImages = await uploadImagesOnly(images, product.id, "product");

    const wooData = new FormData();
    uploadedImages.images.forEach((filePath, index) => {
        wooData.append(`images[${index}][src]`, filePath.src);
    });
    wooData.append('name', name);
    wooData.append('type', 'simple');
    wooData.append('manage_stock', '1');
    wooData.append('stock_status', 'instock');
    wooData.append('stock_quantity', '1');
    wooData.append('regular_price', marketPrice.toString());
    wooData.append('description', description);
    // wooData.append('categories[0][id]', category);
    wooData.append('status', 'pending');
    const wooProduct = await axios.post(
        `${process.env.WORDPRESS_URL}/wp-json/wc/v3/products`,
        wooData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            auth: {
                username: process.env.WOO_CONSUMER_KEY as string,
                password: process.env.WOO_SECRET_KEY as string,
            },
        }
    );

    let newImages: { src: string; id: string; }[] = [];
    if (wooProduct.data.images.length) {
        newImages = wooProduct.data.images.map((image: { src: string; id: string; }) => {
            return { src: image.src, id: image.id.toString() };
        });
    }

    await insertImageModuleOnly(newImages, product.id, "product");
    await deleteDuplicateImages(uploadedImages.images);

    await prisma.product.update({
        where: { id: product.id },
        data: {
            wooId: parseInt(wooProduct.data.id),
            slug: wooProduct.data.slug
        }
    });

    return { success: "Product created successfully" };
}