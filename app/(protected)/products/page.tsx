import prisma from '@/prisma/client';
import React from 'react'
import { auth } from "@/auth";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Image from 'next/image';
import { LuImage } from "react-icons/lu";
import axios from 'axios';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProductItem } from '@/new-types';

const ProductsPage = async () => {
    const { user } = await auth() as { user: { id: string, role: string } };
    const isAdmin = user?.role === "ADMIN";
    const isSales = user?.role === "SALESPERSON";
    const mergeCells = isAdmin || isSales ? 8 : 7;

    let internalProducts = [];
    if (isAdmin || isSales) {
        internalProducts = await prisma.product.findMany({
            orderBy: { id: "desc" }
        });
    } else {
        internalProducts = await prisma.product.findMany({
            where: { userId: Number(user?.id) },
            orderBy: { id: "desc" }
        });
    }

    let products: ProductItem[] = [];
    if (internalProducts.length) {
        const response = await axios.get(
            `${process.env.WORDPRESS_URL}/wp-json/wc/v3/products`,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                auth: {
                    username: process.env.WOO_CONSUMER_KEY as string,
                    password: process.env.WOO_SECRET_KEY as string,
                },
                params: {
                    'include': internalProducts.map(product => product.wooId).join(',')
                }
            },
        );
        if (response.data.length) {
            response.data.forEach((product: { id: string; name: string; status: string; sku: string; permalink: string; images: { src: string; }[]; regular_price: string }) => {
                let thumbnail = '';
                if (product.images.length) {
                    thumbnail = product.images[0].src;
                }
                const { name, status, sku, permalink, regular_price } = product;
                const wooId = parseInt(product.id);
                let description = '';

                let id = '';
                let category = '';
                let marketPrice = Number(regular_price);
                let onlinePrice = 0;
                let vendorSpecialPrice = 0;
                let productName = name;
                internalProducts.filter((internalProduct) => {
                    if (internalProduct.wooId === parseInt(product.id)) {
                        id = internalProduct.id.toString();
                        productName = internalProduct.name;
                        category = internalProduct.category;
                        marketPrice = internalProduct.marketPrice;
                        onlinePrice = internalProduct.onlinePrice || 0;
                        vendorSpecialPrice = internalProduct.vendorSpecialPrice || 0;
                        description = internalProduct.description;
                    }
                });

                let conflicted = false;
                if (productName !== name || marketPrice !== Number(regular_price)) {
                    conflicted = true;
                }

                products.push({ id, name: productName, category, status, sku, slug: permalink, thumbnail, wooId, description, marketPrice, onlinePrice, vendorSpecialPrice, conflicted });
            });
        }
    }

    return (
        <>
            <div className="flex justify-between items-center border-b border-slate-300 pb-3 w-full">
                <h1 className="text-xl font-semibold text-slate-600">
                    {(isAdmin || isSales) ? 'All' : 'My'} Products
                    {(isAdmin || isSales) && <Link href="/products/live">
                        <Badge variant="default" className="ml-2">Live Data</Badge>
                    </Link>}
                </h1>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px]">
                            <LuImage size={18} />
                        </TableHead>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Market Price</TableHead>
                        <TableHead>Online Price</TableHead>
                        <TableHead>Special Price</TableHead>
                        <TableHead className="w-24 text-center">Status</TableHead>
                        <TableHead className="w-20 text-center">View</TableHead>
                        {isAdmin || isSales && <TableHead className="w-20 text-center">
                            Edit
                        </TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.length ? products.map((product) => {
                        const imageUrl = product.thumbnail || '';
                        const conflictedBadge = product.conflicted ? <div className="block">
                            <Badge variant="destructive">Conflict</Badge>
                        </div> : '';
                        const conflicClass = product.conflicted ? 'bg-yellow-50' : '';

                        return (
                            <TableRow key={product.id} className={conflicClass}>
                                <TableCell>{product.thumbnail ? <Image src={imageUrl} alt={product.name} width={80} height={80} /> : 'No Image'}</TableCell>
                                <TableCell>
                                    {product.name}
                                    {conflictedBadge}
                                </TableCell>
                                <TableCell>{product.category}</TableCell>
                                <TableCell>{product.marketPrice ? `$${product.marketPrice}` : ''}</TableCell>
                                <TableCell>{product.onlinePrice ? `$${product.onlinePrice}` : '-'}</TableCell>
                                <TableCell>{product.vendorSpecialPrice ? `$${product.vendorSpecialPrice}` : '-'}</TableCell>
                                <TableCell className="text-center">
                                    <Badge variant={product.status === 'publish' ? 'default' : 'destructive'}>
                                        {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                    {product.status === 'publish' ? <Link target="_blank" href={product.slug}>
                                        <Button size="sm" variant="green">View</Button>
                                    </Link> : ''}
                                </TableCell>
                                {(isAdmin || isSales) && <TableCell className="text-center">
                                    <Link target="_blank" href={`${process.env.WORDPRESS_URL}/wp-admin/post.php?post=${product.wooId}&action=edit`}>
                                        <Button size="sm" variant="default">Edit</Button>
                                    </Link>
                                </TableCell>}
                            </TableRow>
                        );
                    }) : (
                        <TableRow>
                            <TableCell colSpan={mergeCells} className="text-center">
                                No products to show
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </>
    )
}

export default ProductsPage