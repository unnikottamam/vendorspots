import React from 'react';
import { auth } from "@/auth";
import MenuItems from './MenuItems';
import { NavigationItem } from '@/new-types';

const Menu = async () => {
    let menuItems: NavigationItem[] = [];
    const session = await auth();

    if (session?.user) {
        const { user } = await auth() as { user: { id: string, role: string, vendorName: string, hasProfile: boolean } };
        if (user.role === 'ADMIN' || user.role === 'SALESPERSON') {
            menuItems = [
                { name: 'All Products', href: '/products' },
                { name: 'All Vendors', href: '/vendors' },
                { name: 'Users', href: '/users' },
            ];
        } else {
            menuItems = [
                { name: 'My Products', href: '/products' },
                { name: 'Add Product', href: '/products/add' },
            ];
        }
        menuItems.push({ name: 'Profile', href: '/profile' });
    }

    return (
        <MenuItems navigation={menuItems as NavigationItem[]} name={session?.user ? session.user.vendorName?.toString() : ''} role={session?.user ? session.user.role : ''} />
    )
}

export default Menu