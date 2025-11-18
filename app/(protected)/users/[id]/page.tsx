import React from 'react'
import UserForm from '../_components/UserForm'
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getUserById } from '@/data/user';

const UserDetails = async ({ params }: { params: { id: string } }) => {
    const { id } = params;
    const user = await getUserById(parseInt(id as string));
    if (!user) return <div>User not found</div>;

    const userData = {
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        city: user?.city || '',
        state: user?.state || '',
        streetAddress: user?.streetAddress || '',
        zip: user?.zip || '',
        country: user?.country || 'USA',
        role: user?.role
    }

    return (
        <>
            <Link href="/users">
                <Button variant="link">Back</Button>
            </Link>
            <h2 className="text-xl font-semibold py-3 mt-1 border-t">
                Edit User Details
            </h2>
            <UserForm userId={user?.id} user={userData} />
        </>
    )
}

export default UserDetails