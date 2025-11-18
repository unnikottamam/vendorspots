import React from 'react'
import UserForm from '../_components/UserForm'
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const NewUser = async () => {
    return <>
        <div className="flex justify-between items-center pb-2 w-full">
            <h1 className="text-xl font-semibold text-slate-600">
                New User
            </h1>
            <Link href="/users">
                <Button variant="link">Back</Button>
            </Link>
        </div>
        <UserForm />
    </>
}

export default NewUser