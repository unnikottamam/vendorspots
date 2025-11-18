"use server";

import { profileExistsSchema, profileSchema } from "@/validationSchemas/profile";
import prisma from "@/prisma/client";
import { auth, unstable_update } from "@/auth"
import { getProfileByUserId } from "@/data/user";
import { deleteModuleFiles, deleteModuleImages, uploadImages, uploadSingleMedia } from "./images";
import { createFormDataObject } from "@/lib/utility";

export const createProfile = async (formData: FormData) => {
    const session = await auth();
    if (!session) return { error: "You are not authorized to perform this action" };

    const formDataObject = await createFormDataObject(formData);
    const validatedFields = profileSchema.safeParse(formDataObject);
    if (!validatedFields.success) return { error: validatedFields.error.format() };

    const { vendorName, subTitle, description, website, facebook, instagram, images, banner, logo, applicationPdf, businessAddress } = validatedFields.data;

    const existingProfile = await getProfileByUserId(Number(session.user.id));
    const existingvendorName = !existingProfile ? await prisma.profile.findFirst({
        where: {
            vendorName
        }
    }) : null;
    if (existingvendorName) return { error: 'Profile with this vendor name already exists' };

    let profile = null;
    if (existingProfile) {
        profile = await prisma.profile.update({
            where: {
                id: existingProfile.id
            },
            data: {
                vendorName,
                subTitle,
                description,
                website,
                facebook,
                instagram,
                businessAddress
            }
        });

        await deleteModuleImages(existingProfile.id, 'profile');
        await deleteModuleFiles(existingProfile.id, 'profile');
    } else {
        profile = await prisma.profile.create({
            data: {
                vendorName,
                subTitle,
                description,
                website,
                facebook,
                instagram,
                businessAddress,
                userId: Number(session.user.id)
            }
        });
    }

    await unstable_update({ ...session, user: { ...session!.user, hasProfile: !!profile } });
    images.push(banner);
    images.push(logo);
    await uploadImages(images, profile.id, 'profile');
    await uploadSingleMedia(applicationPdf, profile.id, 'profile', 'APPLICATION_PDF');
    return { success: "Profile created successfully" };
}

export const editProfile = async (formData: FormData, profileId: number) => {
    const session = await auth();
    if (!session) return { error: "You are not authorized to perform this action" };

    const formDataObject = await createFormDataObject(formData);
    const validatedFields = profileExistsSchema.safeParse(formDataObject);
    if (!validatedFields.success) return { error: validatedFields.error.format() };

    const { vendorName, subTitle, description, website, facebook, instagram, images, banner, logo, applicationPdf, businessAddress } = validatedFields.data;

    const existingProfile = await prisma.profile.findFirst({
        where: {
            id: profileId
        }
    });
    if (!existingProfile) return { error: 'Profile not found' };

    const existingvendorName = await prisma.profile.findFirst({
        where: {
            vendorName
        }
    });
    if (existingvendorName && existingvendorName.id !== existingProfile.id) return { error: 'Profile with this vendor name already exists' };

    const profile = await prisma.profile.update({
        where: {
            id: profileId
        },
        data: {
            vendorName,
            subTitle,
            description,
            website,
            facebook,
            instagram,
            businessAddress
        }
    });

    const imgArray = images ? images : [];
    if (banner) {
        await deleteModuleFiles(profileId, 'profile', 'BANNER');
        imgArray.push(banner);
    }
    if (logo) {
        await deleteModuleFiles(profileId, 'profile', 'LOGO');
        imgArray.push(logo);
    }
    await uploadImages(imgArray, profileId, 'profile');
    if (applicationPdf) {
        await deleteModuleFiles(profileId, 'profile', 'APPLICATION_PDF');
        await uploadSingleMedia(applicationPdf, profileId, 'profile', 'APPLICATION_PDF');
    }
    return { success: "Profile updated successfully" };
}