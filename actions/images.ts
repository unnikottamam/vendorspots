"use server";

import prisma from "@/prisma/client";
import axios from "axios";
import { ImageType } from "@prisma/client";

export const getModuleImages = async (moduleId: number, moduleName: string) => {
    const images = await prisma.moduleToImage.findMany({
        where: {
            moduleId,
            moduleName
        }, orderBy: {
            id: 'desc'
        }
    });

    return images;
}

export const getThumbnail = async (moduleId: number, moduleName: string) => {
    const thumbnail = await prisma.moduleToImage.findFirst({
        where: {
            moduleId,
            moduleName,
            imageType: "THUMBNAIL"
        }
    });

    return thumbnail;
}

export const getLogoImage = async (moduleId: number, moduleName: string) => {
    const logo = await prisma.moduleToImage.findFirst({
        where: {
            moduleId,
            moduleName,
            imageType: "LOGO"
        }, orderBy: {
            id: 'desc'
        }
    });

    return logo;
}

export const getBannerImage = async (moduleId: number, moduleName: string) => {
    const banner = await prisma.moduleToImage.findFirst({
        where: {
            moduleId,
            moduleName,
            imageType: "BANNER"
        }, orderBy: {
            id: 'desc'
        }
    });

    return banner;
}

export const getMediaByIdAndType = async (moduleId: number, moduleName: string, imageType: ImageType) => {
    const media = await prisma.moduleToImage.findFirst({
        where: {
            moduleId,
            moduleName,
            imageType
        }
    });

    return media;
}

export const uploadImages = async (images: File[], moduleId: number, moduleName: string) => {
    const savedFilePaths: { src: string; id: string }[] = [];
    const uploadImagePromises = images.map(async (file: File, index: number) => {
        const imgData = new FormData();
        imgData.append(`file`, file);
        const response = await axios.post(
            `${process.env.WORDPRESS_URL}/wp-json/wp/v2/media`,
            imgData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                auth: {
                    username: process.env.WORDPRESS_USER as string,
                    password: process.env.WORDPRESS_PASS as string
                },
            }
        );

        let imageType: ImageType | null = null;
        if (moduleName === "profile") {
            imageType = index === images.length - 2 ? "BANNER" : index === images.length - 1 ? "LOGO" : null;
        } else if (moduleName === "product") {
            imageType = index === images.length - 1 ? "THUMBNAIL" : null;
        }

        await prisma.moduleToImage.create({
            data: {
                moduleId,
                imageId: response.data.id.toString(),
                moduleName,
                url: response.data.source_url.replace(`${process.env.WORDPRESS_URL}/wp-content/uploads/`, ''),
                imageType
            }
        });
        savedFilePaths.push({ src: response.data.source_url, id: response.data.id });
    });

    await Promise.all(uploadImagePromises);
    return { success: "Images uploaded successfully", images: savedFilePaths };
}

export const uploadSingleMedia = async (file: File, moduleId: number, moduleName: string, imageType: ImageType) => {
    const mediaData = new FormData();
    mediaData.append(`file`, file);
    const response = await axios.post(
        `${process.env.WORDPRESS_URL}/wp-json/wp/v2/media`,
        mediaData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            auth: {
                username: process.env.WORDPRESS_USER as string,
                password: process.env.WORDPRESS_PASS as string
            },
        }
    );

    await prisma.moduleToImage.create({
        data: {
            moduleId,
            imageId: response.data.id.toString(),
            moduleName,
            url: response.data.source_url.replace(`${process.env.WORDPRESS_URL}/wp-content/uploads/`, ''),
            imageType
        }
    });
    return { success: "Image uploaded successfully", src: response.data.source_url, id: response.data.id };
}

export const uploadImagesOnly = async (images: File[], moduleId: number, moduleName: string) => {
    const savedFilePaths: { src: string; id: string }[] = [];
    const uploadPromises = images.map(async (file) => {
        const imgData = new FormData();
        imgData.append(`file`, file);
        const response = await axios.post(
            `${process.env.WORDPRESS_URL}/wp-json/wp/v2/media`,
            imgData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                auth: {
                    username: process.env.WORDPRESS_USER as string,
                    password: process.env.WORDPRESS_PASS as string
                },
            }
        );
        savedFilePaths.push({ src: response.data.source_url, id: response.data.id });
    });
    await Promise.all(uploadPromises);

    return { success: "Images uploaded successfully", images: savedFilePaths };
}

export const insertImageModuleOnly = async (images: { src: string; id: string }[], moduleId: number, moduleName: string) => {
    const savedFilePaths: { src: string; id: string }[] = [];
    const insertPromises = images.map(async (file, index) => {
        let imageType: ImageType | null = null;
        if (moduleName === "profile") {
            imageType = index === images.length - 2 ? "BANNER" : index === images.length - 1 ? "LOGO" : null;
        } else if (moduleName === "product") {
            imageType = index === images.length - 1 ? "THUMBNAIL" : null;
        }
        await prisma.moduleToImage.create({
            data: {
                moduleId,
                imageId: file.id.toString(),
                moduleName,
                url: file.src.replace(`${process.env.WORDPRESS_URL}/wp-content/uploads/`, ''),
                imageType
            }
        });
        savedFilePaths.push({ src: file.src, id: file.id });
    });

    await Promise.all(insertPromises);
    return { success: "Images inserted successfully", images: savedFilePaths };
}

export const deleteDuplicateImages = async (images: { src: string; id: string }[]) => {
    const deletePromises = images.map(async (file) => {
        await axios.delete(
            `${process.env.WORDPRESS_URL}/wp-json/wp/v2/media/${file.id}?force=true`,
            {
                auth: {
                    username: process.env.WORDPRESS_USER as string,
                    password: process.env.WORDPRESS_PASS as string
                },
            }
        );
    });

    await Promise.all(deletePromises);
    return { success: "Duplicate images deleted successfully" };
}

export const deleteModuleImages = async (moduleId: number, moduleName: string, type?: ImageType) => {
    const images = await prisma.moduleToImage.findMany({
        where: {
            moduleId,
            moduleName,
            imageType: type ? type : undefined
        }
    });
    if (images.length) {
        const imagesToDelete = images.map((image) => {
            return { src: image.url, id: image.imageId };
        });

        await deleteDuplicateImages(imagesToDelete);
    }
}

export const deleteModuleFiles = async (moduleId: number, moduleName: string, type?: ImageType) => {
    await prisma.moduleToImage.deleteMany({
        where: {
            moduleId,
            moduleName,
            imageType: type ? type : undefined
        }
    });

    return { success: "Module files deleted successfully" };
}