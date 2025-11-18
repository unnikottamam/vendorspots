import React from 'react'
import { getProfileByUserId, getUserById } from '@/data/user'
import { ModuleToImage } from '@prisma/client'
import { getBannerImage, getLogoImage, getMediaByIdAndType, getModuleImages } from '@/actions/images'
import ProfileForm from '../../profile/_components/ProfileForm'
import ProfileHeader from '../../profile/_components/ProfileHeader'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import MessageModal from '@/app/components/MessageModal'
import { MessageModalProps } from '@/new-types'
import { BsEnvelope } from "react-icons/bs";
import { TbUserEdit } from "react-icons/tb";
import { Badge } from '@/components/ui/badge';
import { LuMap, LuPhone } from 'react-icons/lu';
import CopyContent from '@/components/utils/CopyContent'
import ApproveVendor from '../_components/AprproveVendor'

const VendorDetails = async ({ params }: { params: { id: string } }) => {
    const { id } = params;
    const profile = await getProfileByUserId(Number(id), 'VENDOR');
    if (!profile) {
        return <div>Vendor not found</div>
    }

    const existingData = {
        vendorName: profile.vendorName,
        subTitle: profile.subTitle || '',
        description: profile.description || '',
        website: profile.website || '',
        facebook: profile.facebook || '',
        instagram: profile.instagram || '',
        businessAddress: profile.businessAddress || '',
    }
    const images = await getModuleImages(profile.id, 'profile');
    const profileImages = images?.filter((image: ModuleToImage) => image.imageType !== 'BANNER' && image.imageType !== 'LOGO' && image.imageType !== 'APPLICATION_PDF');
    const logo = await getLogoImage(profile.id, 'profile');
    const banner = await getBannerImage(profile.id, 'profile');
    const applicationPdf = await getMediaByIdAndType(profile.id, 'profile', 'APPLICATION_PDF');

    const userDetails = await getUserById(Number(id));
    const userInfo = {
        userName: profile.vendorName,
        userId: Number(id)
    }
    const profileHeaderInfo = {
        ...existingData,
        logo,
        banner,
        profileImages,
        applicationPdf,
        active: profile.approved
    }
    const messageTypes = ['mail', 'sms'];
    const address = profile.businessAddress ? profile.businessAddress : `${userDetails!.streetAddress}, ${userDetails!.city}, ${userDetails!.state} - ${userDetails!.zip}`;

    return <>
        <Link href="/vendors">
            <Button variant="link">Back to vendors</Button>
        </Link>
        <ProfileHeader headerInfo={profileHeaderInfo} />
        <h2 className="text-xl font-semibold pt-3 mt-8 mb-2 border-t">
            Contact Vendor
            <Link href={`/users/${id}`} target="_blank">
                <Button variant="link" className="gap-1" size="sm">
                    <TbUserEdit />
                    Edit User
                </Button>
            </Link>
            <ApproveVendor profileId={profile.id} currentStatus={profile.approved} />
        </h2>
        <div className="text-slate-600 font-semibold flex items-center gap-2 pb-2">
            <span>{userDetails!.firstName} {userDetails!.lastName}</span>
            <span>|</span>
            <Badge variant="outline">
                <LuMap size={12} />
                <CopyContent text={address} />
            </Badge>
            <Badge variant="outline">
                <BsEnvelope size={12} />
                <CopyContent text={userDetails!.email} value={`${profile.vendorName} <${userDetails!.email}>;`} />
            </Badge>
            <Badge variant="outline">
                <LuPhone size={12} />
                <CopyContent text={userDetails!.phone} />
            </Badge>
        </div>
        <div className="flex gap-2">
            {messageTypes.map((type) => {
                const modalInfo: MessageModalProps = {
                    type: type as "mail" | "sms",
                    ...userInfo
                }
                return <MessageModal key={type} modalInfo={modalInfo} />
            })}
        </div>
        <h2 className="text-xl font-semibold py-3 mt-5 border-t">Edit Profile</h2>
        <ProfileForm redirectURL={`/vendors/${id}`} existingData={existingData} profileId={profile.id} />
    </>
}

export default VendorDetails