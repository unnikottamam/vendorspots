"use client";

import React, { useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input"
import { productSchema } from "@/validationSchemas/product"
import { Textarea } from "@/components/ui/textarea";
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { DEFAULT_LOGIN_REDIRECT } from '@/routes';
import { ProductCategory } from '@prisma/client';
import { createProduct } from '@/actions/product';

const AddProduct = () => {
    const router = useRouter();
    const initialData = {
        name: '',
        description: '',
        marketPrice: '',
        vendorSpecialPrice: '',
        onlinePrice: '',
        thumbnail: undefined,
        images: [],
        category: undefined,
    }
    const form = useForm<z.infer<typeof productSchema>>({
        resolver: zodResolver(productSchema),
        defaultValues: initialData,
    });

    const [logo, setLogo] = useState<File | null>(null);
    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0];
            if (!file) return;
            if (file.type !== 'image/jpeg' && file.type !== 'image/png' && file.type !== 'image/jpg') {
                toast.error('Invalid file type. Please upload a valid image file');
                return;
            }
            setLogo(file);
            form.setValue('thumbnail', file, { shouldValidate: true });
        }
    };

    const [images, setImages] = useState<File[]>([]);
    const onDrop = (acceptedFiles: File[]) => {
        setImages(acceptedFiles);
        form.setValue('images', acceptedFiles, { shouldValidate: true });
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop,
        maxFiles: 2,
        accept: {
            'image/jpeg': [],
            'image/png': []
        }
    });

    const onSubmit = async (data: z.infer<typeof productSchema>) => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('description', data.description);
        formData.append('category', data.category);
        formData.append('marketPrice', data.marketPrice);
        formData.append('vendorSpecialPrice', data.vendorSpecialPrice || '');
        formData.append('onlinePrice', data.onlinePrice || '');
        formData.append('thumbnail', data.thumbnail as File);
        data.images.forEach((image) => {
            formData.append('images[]', image);
        });

        const response = await createProduct(formData);
        if (response && 'error' in response) {
            toast.error(response.error as string);
        } else {
            toast.success('Product added successfully');
            router.push(DEFAULT_LOGIN_REDIRECT);
            router.refresh();
        }
    }

    return (
        <div>
            <Alert className="mb-4" variant="primary">
                <AlertTitle>Add a Product</AlertTitle>
                <AlertDescription>
                    Please complete the form below to add a product.
                </AlertDescription>
            </Alert>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 shadow-lg border rounded-md space-y-3">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Prouct Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Product Name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Product Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Product Description" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="category"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a Category" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {Object.values(ProductCategory).map((category) => (
                                                <SelectItem key={category} value={category}>
                                                    {category}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <FormField
                                control={form.control}
                                name="onlinePrice"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Online Price</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="100" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="marketPrice"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Market Price</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="100" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="vendorSpecialPrice"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Vendor Special</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="100" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                    <div className="p-4 shadow-lg border rounded-md space-y-3">
                        <FormField
                            control={form.control}
                            name="thumbnail"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Thumbnail Image</FormLabel>
                                    <FormControl>
                                        <Input type="file" {...field} onChange={handleLogoChange} value={undefined} />
                                    </FormControl>
                                    {logo && (
                                        <Image
                                            src={URL.createObjectURL(logo)}
                                            alt={logo.name}
                                            className="p-1 border"
                                            quality={85}
                                            width={100}
                                            height={100}
                                            style={{ height: '100px' }}
                                        />
                                    )}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="images"
                            defaultValue={[]}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Product Images</FormLabel>
                                    <div {...getRootProps()} className="border py-2 px-3 rounded-md border-gray-300">
                                        <input {...getInputProps()} />
                                        <p className="text-sm text-center text-destructive">
                                            <em>
                                                Drag and drop <strong>max 2</strong> images here, or click to select <strong>multiple files</strong>
                                            </em>
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-4 gap-2">
                                        {images.map((image, index) => (
                                            <Image
                                                key={index}
                                                src={URL.createObjectURL(image)}
                                                alt={image.name}
                                                className="w-full p-1 border"
                                                quality={85}
                                                width={100}
                                                height={100}
                                                style={{ height: '100px' }}
                                            />
                                        ))}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <Button type="submit">Submit</Button>
                </form>
            </Form>
        </div>
    )
}

export default AddProduct