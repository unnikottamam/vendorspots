import React from 'react'
import { auth } from "@/auth"
import { AlertCircle } from "lucide-react"
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import ProfileForm from './_components/ProfileForm'
import { getProfileByUserId, getUserById } from '@/data/user'
import { ModuleToImage } from '@prisma/client'
import { getBannerImage, getLogoImage, getMediaByIdAndType, getModuleImages } from '@/actions/images'
import ProfileHeader from './_components/ProfileHeader';

const Profile = async () => {
    const session = await auth();
    const profile = await getProfileByUserId(Number(session!.user.id));
    let existingData = null;
    let logo: ModuleToImage | null = null;
    let banner: ModuleToImage | null = null;
    let profileImages: ModuleToImage[] | null = null;
    let applicationPdf: ModuleToImage | null = null;
    const moduleName: string = 'profile';

    if (profile) {
        const images = await getModuleImages(profile.id, moduleName);
        if (images.length) {
            profileImages = images.filter((image: ModuleToImage) =>
                image.imageType !== 'BANNER' &&
                image.imageType !== 'LOGO' &&
                image.imageType !== 'APPLICATION_PDF'
            );
        }
        logo = await getLogoImage(profile.id, moduleName);
        banner = await getBannerImage(profile.id, moduleName);
        applicationPdf = await getMediaByIdAndType(profile!.id, moduleName, 'APPLICATION_PDF');
        existingData = {
            vendorName: profile.vendorName,
            subTitle: profile.subTitle || '',
            description: profile.description || '',
            website: profile.website || '',
            facebook: profile.facebook || '',
            instagram: profile.instagram || '',
            businessAddress: profile.businessAddress || '',
        }
    }

    if (!existingData) {
        return <>
            <Alert className="mb-4" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Create a profile</AlertTitle>
                <AlertDescription>Please complete your profile before proceeding.</AlertDescription>
            </Alert>
            <ProfileForm />
        </>
    }

    const userDetails = await getUserById(Number(session!.user.id));
    const profileHeaderInfo = {
        ...existingData,
        logo,
        banner,
        profileImages,
        applicationPdf,
        active: userDetails!.isActive
    }

    return <>
        <ProfileHeader headerInfo={profileHeaderInfo} />
        <h2 className="text-xl font-semibold py-3 mt-8 border-t">Edit Profile</h2>
        <ProfileForm existingData={existingData} profileId={profile!.id} />
    </>
}

export default Profile