import { ModuleToImage } from "@prisma/client";

interface ProductInfo {
    id: string;
    name: string;
    marketPrice: number;
    onlinePrice: number | null;
    vendorSpecialPrice: number | null;
    category: string;
}

interface ProductItem extends ProductInfo {
    wooId: number;
    status: string;
    sku: string | null;
    description: string;
    thumbnail: string;
    slug: string;
    conflicted: boolean;
}

interface UserBasicInfo {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    company: string | null;
    phone: string;
    streetAddress: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

interface UserInfo extends UserBasicInfo {
    role: string;
    isActive: boolean;
}

interface NavigationItem {
    name: string;
    href: string;
}

interface SearchParams {
    query?: string;
    page?: string;
    filter?: string;
}

interface VendorUser extends UserBasicInfo {
    isActive: boolean;
    Product: string[];
}

interface VendorInfo {
    id: string;
    vendorName: string;
    subTitle: string;
    user: VendorUser;
    approved: boolean;
}

interface VendorHeader {
    vendorName: string;
    subTitle: string;
    description: string;
    website: string;
    facebook: string;
    instagram: string;
    logo?: { url: string } | null;
    banner?: { url: string } | null;
    profileImages?: ModuleToImage[] | null;
    applicationPdf?: ModuleToImage | null;
    active?: boolean;
}

interface MessageModalProps {
    type: "mail" | "sms";
    userId: number;
    userName: string;
}