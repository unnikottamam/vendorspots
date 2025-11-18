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
import { Input } from "@/components/ui/input"
import { profileExistsSchema, profileSchema } from '@/validationSchemas/profile';
import { Textarea } from "@/components/ui/textarea";
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { createProfile, editProfile } from '@/actions/profile';
import { useRouter } from 'next/navigation';
import { DEFAULT_LOGIN_REDIRECT, FIRST_LOGIN_REDIRECT } from '@/routes';
import Loading from '@/components/ui/Loading';

type CreateProfileSchema = z.infer<typeof profileSchema>;
type EditProfileSchema = z.infer<typeof profileExistsSchema>;

const ProfileForm = ({ existingData, redirectURL, profileId }: { existingData?: EditProfileSchema, redirectURL?: string, profileId?: number }) => {
    const router = useRouter();
    const schema = existingData ? profileExistsSchema : profileSchema;
    const initialData = {}

    const form = useForm<CreateProfileSchema | EditProfileSchema>({
        resolver: zodResolver(schema),
        defaultValues: existingData ? {
            vendorName: existingData.vendorName,
            subTitle: existingData.subTitle,
            description: existingData.description,
            website: existingData.website,
            facebook: existingData.facebook,
            instagram: existingData.instagram,
            businessAddress: existingData.businessAddress,
            logo: null,
            banner: null,
            applicationPdf: null,
            images: []
        } : initialData,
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
            form.setValue('logo', file, { shouldValidate: true });
        }
    };

    const [banner, setBanner] = useState<File | null>(null);
    const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0];
            if (!file) return;
            if (file.type !== 'image/jpeg' && file.type !== 'image/png' && file.type !== 'image/jpg') {
                toast.error('Invalid file type. Please upload a valid image file');
                return;
            }
            setBanner(file);
            form.setValue('banner', file, { shouldValidate: true });
        }
    };

    const [applicationPdf, setApplicationPdf] = useState<File | null>(null);
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0];
            if (!file) return;
            if (file.type !== 'application/pdf') {
                toast.error('Invalid file type. Please upload a valid PDF file');
                return;
            }
            setApplicationPdf(file);
            form.setValue('applicationPdf', file, { shouldValidate: true });
        }
    };

    const [images, setImages] = useState<File[]>([]);
    const onDrop = (acceptedFiles: File[]) => {
        setImages(acceptedFiles);
        form.setValue('images', acceptedFiles, { shouldValidate: true });
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop,
        maxFiles: 5,
        minSize: 2,
        accept: {
            'image/jpeg': [],
            'image/png': []
        }
    });

    const onSubmit = async (data: EditProfileSchema | CreateProfileSchema) => {
        const formData = new FormData();
        formData.append('vendorName', data.vendorName);
        formData.append('subTitle', data.subTitle as string || '');
        formData.append('description', data.description as string);
        formData.append('website', data.website as string);
        formData.append('facebook', data.facebook as string);
        formData.append('instagram', data.instagram as string);
        formData.append('businessAddress', data.businessAddress as string);
        if (data.logo) {
            formData.append('logo', data.logo as File);
        }
        if (data.banner) {
            formData.append('banner', data.banner as File);
        }
        if (data.applicationPdf) {
            formData.append('applicationPdf', data.applicationPdf as File);
        }
        if (data.images) {
            data.images.forEach((image) => {
                formData.append('images[]', image);
            });
        }

        const response = (existingData && profileId) ? await editProfile(formData, profileId) : await createProfile(formData);
        if (response.error) {
            toast.error(response.error as string);
        } else if (response.success) {
            toast.success(response.success as string);
            const newPageURL = redirectURL ? redirectURL : existingData ? FIRST_LOGIN_REDIRECT : DEFAULT_LOGIN_REDIRECT;
            router.push(newPageURL);
            router.refresh();
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                <div className="p-4 shadow-lg border rounded-md space-y-3">
                    <FormField
                        control={form.control}
                        name="vendorName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Vendor Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="This is the name of your business or store" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="subTitle"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Sub Title</FormLabel>
                                <FormControl>
                                    <Input placeholder=" short description of your business" {...field} />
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
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="A detailed description of your business" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="website"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Website</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="facebook"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Facebook</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://facebook.com/example" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="instagram"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Instagram</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://instagram.com/example" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="businessAddress"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Business Address</FormLabel>
                                <FormControl>
                                    <Input placeholder="123, Example Street, City" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <div className="p-4 shadow-lg border rounded-md space-y-3">
                    <FormField
                        control={form.control}
                        name="logo"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Logo</FormLabel>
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
                        name="banner"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Banner</FormLabel>
                                <FormControl>
                                    <Input type="file" {...field} onChange={handleBannerChange} value={undefined} />
                                </FormControl>
                                {banner && (
                                    <Image
                                        src={URL.createObjectURL(banner)}
                                        alt={banner.name}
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
                                <FormLabel>Store Images</FormLabel>
                                <div {...getRootProps()} className="border py-2 px-3 rounded-md border-gray-300">
                                    <input {...getInputProps()} />
                                    <p className="text-sm text-center text-destructive">
                                        <em>
                                            Drag and drop <strong>max 5</strong> and <strong>min 2</strong> images here, or click to select <strong>multiple files</strong>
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
                    <FormField
                        control={form.control}
                        name="applicationPdf"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Application PDF</FormLabel>
                                <FormControl>
                                    <Input type="file" {...field} onChange={handleFileChange} value={undefined} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {existingData ? 'Update Profile' : 'Create Profile'}
                </Button>
                {form.formState.isSubmitting && (
                    <Loading text="Please wait..." />
                )}
            </form>
        </Form>
    )
}

export default ProfileForm