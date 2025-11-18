import React from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from '@/components/ui/badge';
import { LucideMail } from 'lucide-react';
import { LuMap, LuPhone } from 'react-icons/lu';
import Image from 'next/image';
import Search from '@/app/components/Search';
import { getVendors } from '@/data/vendors';
import { SearchParams, VendorInfo } from '@/new-types';
import { EyeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import CopyContent from '@/components/utils/CopyContent';
import { IoShieldCheckmarkSharp } from 'react-icons/io5';
import FilterComponent from '@/app/components/Filter';

const VendorList = async ({ searchParams }: { searchParams?: SearchParams }) => {
    const query = searchParams?.query || '';
    const filter = searchParams?.filter || '';
    const { vendors, logoImages } = await getVendors({ query, withImages: true, filter }) as unknown as { vendors: VendorInfo[], logoImages: { [key: string]: string } };

    return (
        <>
            <div className="flex justify-between items-center border-b border-slate-300 pb-3 w-full">
                <h1 className="text-xl font-semibold text-slate-600">All Vendors</h1>
                <div className="flex justify-center items-center space-x-2">
                    <FilterComponent fields={['approved']} />
                    <Search placeholder="Search Vendors..." />
                </div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-24 hidden md:table-cell"></TableHead>
                        <TableHead className="w-1/4">Vendor Name</TableHead>
                        <TableHead className="w-1/6 hidden sm:table-cell">Info</TableHead>
                        <TableHead className="w-56 hidden md:table-cell">Phone</TableHead>
                        <TableHead className="w-24 hidden lg:table-cell">Products</TableHead>
                        <TableHead className="w-24 hidden lg:table-cell">Approved</TableHead>
                        <TableHead className="w-20 text-right"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {vendors.length ? vendors.map((vendor) => {
                        const vendorEmail = <Badge variant="outline">
                            <LucideMail size={12} />
                            <CopyContent text={vendor.user.email} value={`${vendor.vendorName} <${vendor.user.email}>;`} />
                        </Badge>;
                        const vendorphone = <Badge variant="outline">
                            <LuPhone size={12} />
                            <CopyContent text={vendor.user.phone} />
                        </Badge>;
                        const vendorInfo = <Badge variant="outline">
                            <CopyContent text={`${vendor.user.firstName} ${vendor.user.lastName}`} />
                        </Badge>;
                        const prodInfo = <Badge variant="outline">{vendor.user.Product.length}</Badge>
                        const address = `${vendor.user.streetAddress}, ${vendor.user.city}, ${vendor.user.state}`;
                        return (
                            <TableRow key={vendor.id}>
                                <TableCell className="hidden md:table-cell">
                                    {logoImages[vendor.id] ? (
                                        <Image className="rounded-full" src={logoImages[vendor.id]} alt={vendor.vendorName} width={38} height={38} />
                                    ) : ''}
                                </TableCell>
                                <TableCell>
                                    <strong className="block">{vendor.vendorName}</strong>
                                    <Badge variant="outline">
                                        <LuMap size={12} />
                                        <CopyContent text={address} value={`${vendor.vendorName}, ${address}`} />
                                    </Badge>
                                    <div className="block sm:hidden">
                                        {vendorInfo}
                                    </div>
                                    <div className="block sm:hidden">
                                        {vendorEmail}
                                    </div>
                                    <div className="block sm:hidden">
                                        {vendorphone}
                                    </div>
                                    <div className="block sm:hidden">
                                        {prodInfo}
                                        <Badge variant="outline">Products</Badge>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden sm:table-cell">
                                    <div className="block">
                                        {vendorInfo}
                                    </div>
                                    {vendorEmail}
                                    <div className="block md:hidden">
                                        {vendorphone}
                                    </div>
                                    <div className="block lg:hidden">
                                        {prodInfo}
                                        <Badge variant="outline">Products</Badge>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                    {vendorphone}
                                </TableCell>
                                <TableCell className="text-center hidden lg:table-cell">
                                    {prodInfo}
                                </TableCell>
                                <TableCell className="text-center hidden lg:table-cell">
                                    <div className="flex justify-center align-middle">
                                        {vendor.approved ? <IoShieldCheckmarkSharp className="text-green-500" size={20} /> : null}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/vendors/${vendor.user.id}`}>
                                        <Button variant="secondary" size="sm" className="border">
                                            <EyeIcon size={16} />
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        );
                    }) : (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center">
                                No vendors found
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </>
    )
}

export default VendorList