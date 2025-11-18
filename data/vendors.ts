"use server";
import { getLogoImage } from "@/actions/images";
import prisma from "@/prisma/client";

export const getVendors = async ({ query, withImages, filter }: { query: string, withImages?: boolean, filter?: string }) => {
    const acceptedFilters = ['approved'];
    const filterQuery = filter ? filter.split(',').map(f => ({
        [f]: true
    })) : [];
    filterQuery.forEach(f => {
        if (!acceptedFilters.includes(Object.keys(f)[0])) {
            filterQuery.splice(filterQuery.indexOf(f), 1);
        }
    });

    const vendors = await prisma.profile.findMany({
        where: {
            user: {
                role: 'VENDOR'
            },
            OR: [
                {
                    vendorName: {
                        contains: query,
                    }
                },
                {
                    user: {
                        OR: [
                            {
                                firstName: {
                                    contains: query
                                }
                            },
                            {
                                lastName: {
                                    contains: query
                                }
                            },
                            {
                                email: {
                                    contains: query
                                }
                            },
                            {
                                phone: {
                                    contains: query
                                }
                            }
                        ]
                    }
                }
            ],
            AND: filterQuery
        },
        select: {
            user: {
                select: {
                    id: true,
                    email: true,
                    streetAddress: true,
                    firstName: true,
                    lastName: true,
                    company: true,
                    state: true,
                    city: true,
                    phone: true,
                    country: true,
                    isActive: true,
                    Product: {
                        select: {
                            id: true
                        }
                    }
                }
            },
            vendorName: true,
            subTitle: true,
            id: true,
            approved: true
        }
    });

    const logoImages: { [key: string]: string } = {};
    if (withImages) {
        await Promise.all(vendors.map(async vendor => {
            const logo = await getLogoImage(vendor.id, 'profile');
            if (logo) {
                logoImages[vendor.id] = `${process.env.WORDPRESS_URL}/wp-content/uploads/${logo.url}`;
            }
        }));
    }

    return { vendors, logoImages };
}

export const getVendorById = async (id: number) => {
    const vendor = await prisma.profile.findUnique({
        where: {
            id: id,
            user: {
                role: 'VENDOR'
            }
        },
        select: {
            user: {
                select: {
                    id: true,
                    email: true,
                    streetAddress: true,
                    firstName: true,
                    lastName: true,
                    company: true,
                    state: true,
                    city: true,
                    phone: true,
                    country: true,
                    isActive: true,
                    Product: {
                        select: {
                            id: true
                        }
                    }
                }
            },
            vendorName: true,
            subTitle: true,
            id: true,
        }
    });

    if (!vendor) return null;
    const logo = await getLogoImage(vendor.id, 'profile');
    const logoImage = logo ? `${process.env.WORDPRESS_URL}/wp-content/uploads/${logo.url}` : null;

    return { vendor, logoImage };
}