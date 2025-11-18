import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getMediaByIdAndType, getModuleImages } from "@/actions/images";

export async function GET() {
    const vendors = await prisma.profile.findMany({
        select: {
            vendorName: true,
            subTitle: true,
            description: true,
            id: true,
            website: true,
            facebook: true,
            instagram: true,
            businessAddress: true,
            user: {
                select: {
                    email: true,
                    phone: true,
                }
            }
        },
        where: {
            approved: true,
            user: {
                role: 'VENDOR',
                isActive: true,
                isVerified: true
            }
        }
    });
    const vendorList = await Promise.all(vendors.map(async vendor => {
        const logo = await getMediaByIdAndType(vendor.id, 'profile', 'LOGO');
        const banner = await getMediaByIdAndType(vendor.id, 'profile', 'BANNER');
        const images = await getModuleImages(vendor.id, 'profile');
        const vendorImages = images?.filter((image) => image.imageType !== 'BANNER' && image.imageType !== 'LOGO' && image.imageType !== 'APPLICATION_PDF');

        const social = {
            website: vendor.website,
            facebook: vendor.facebook,
            instagram: vendor.instagram
        };
        const contact = {
            email: vendor.user.email,
            phone: vendor.user.phone,
            address: vendor.businessAddress || ''
        };
        return {
            vendorName: vendor.vendorName,
            subTitle: vendor.subTitle,
            description: vendor.description,
            logo: `${process.env.WORDPRESS_URL}/wp-content/uploads/${logo?.url}`,
            banner: `${process.env.WORDPRESS_URL}/wp-content/uploads/${banner?.url}`,
            images: vendorImages.map((image) => `${process.env.WORDPRESS_URL}/wp-content/uploads/${image.url}`),
            social,
            contact
        }
    }));

    return NextResponse.json(vendorList);
}