import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ModuleToImage } from '@prisma/client'
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
} from "@/components/ui/card"
import { BsGlobe2 } from "react-icons/bs";
import { MdFacebook } from "react-icons/md";
import { AiFillInstagram } from "react-icons/ai";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import { LuDownload } from 'react-icons/lu';
import { VendorHeader } from '@/new-types';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"

const ProfileHeader = ({ headerInfo }: { headerInfo: VendorHeader }) => {
    return (
        <div className="mb-4 relative shadow-md rounded-lg">
            <div
                className="bg-cover bg-center h-full w-full absolute top-0 left-0 z-0 rounded-lg"
                style={{
                    backgroundImage: `url(${process.env.WORDPRESS_URL}/wp-content/uploads/${headerInfo.banner!.url})`
                }}
            />
            <Card className="relative z-10 bg-opacity-85 bg-white text-slate-950 pt-5">
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <div className="flex items-center mb-2">
                                <Image
                                    className="rounded-full"
                                    src={`${process.env.WORDPRESS_URL}/wp-content/uploads/${headerInfo.logo!.url}`}
                                    alt={headerInfo.vendorName}
                                    width={50}
                                    height={50}
                                />
                                <div className="ml-4">
                                    <h3 className="text-lg font-semibold text-slate-900">
                                        {headerInfo.vendorName}
                                    </h3>
                                    <p className="text-sm text-slate-600">{headerInfo.subTitle}</p>
                                </div>
                            </div>
                            <p className="text-sm text-slate-600">{headerInfo.description}</p>
                            {headerInfo.applicationPdf && <div className="flex pt-2">
                                <Link download target="_blank" href={`${process.env.WORDPRESS_URL}/wp-content/uploads/${headerInfo.applicationPdf.url}`} className="text-blue-500">
                                    <Badge variant="outline">
                                        <LuDownload /> Application PDF
                                    </Badge>
                                </Link>
                            </div>}
                            <div className={`flex gap-2 pt-3 relative ${headerInfo.active ? 'pl-12' : ''}`}>
                                {headerInfo.active && <IoShieldCheckmarkSharp size={34} className="absolute left-0 top-1 text-green-500 border-2 border-green-500 rounded-full p-1" title='Verified Vendor' />}
                                {headerInfo.website && <Link target="_blank" href={headerInfo.website} className="text-blue-500">
                                    <Badge><BsGlobe2 /> Website</Badge>
                                </Link>}
                                {headerInfo.facebook && <Link target="_blank" href={headerInfo.facebook} className="text-blue-500">
                                    <Badge><MdFacebook /> Facebook</Badge>
                                </Link>}
                                {headerInfo.instagram && <Link target="_blank" href={headerInfo.instagram} className="text-blue-500">
                                    <Badge><AiFillInstagram /> Instagram</Badge>
                                </Link>}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">Store Images</h3>
                            <div className="flex gap-2">
                                <Carousel
                                    opts={{
                                        align: "start",
                                    }}
                                    className="w-full mr-8"
                                >
                                    <CarouselContent>
                                        {headerInfo.profileImages?.map((image: ModuleToImage, index: number) => (
                                            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                                                <Image
                                                    src={`${process.env.WORDPRESS_URL}/wp-content/uploads/${image.url}`}
                                                    alt={headerInfo.vendorName}
                                                    width={150}
                                                    height={150}
                                                    className="rounded-lg"
                                                />
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    <CarouselPrevious />
                                    <CarouselNext />
                                </Carousel>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default ProfileHeader