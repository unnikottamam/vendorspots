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
import { EyeIcon, LucideMail, PlusIcon } from 'lucide-react';
import { LuMap, LuPhone } from 'react-icons/lu';
import Search from '@/app/components/Search';
import { getAllUsers } from '@/data/user';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SearchParams } from '@/new-types';
import CopyContent from '@/components/utils/CopyContent';

const UserList = async ({ searchParams }: { searchParams?: SearchParams }) => {
    const query = searchParams?.query || '';
    const users = await getAllUsers({ query });

    if (!users) {
        return null;
    }
    return (
        <>
            <div className="md:flex justify-between items-center border-b border-slate-300 pb-3 w-full">
                <h1 className="text-xl font-semibold text-slate-600">All Users</h1>
                <div className="flex items-center space-x-2">
                    <Search placeholder="Search Users..." />
                    <Link href="/users/new">
                        <Button variant="green" className="flex items-center gap-1">
                            <PlusIcon size={14} />
                            New User
                        </Button>
                    </Link>
                </div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-48">User Name</TableHead>
                        <TableHead className="w-1/3 hidden sm:table-cell">Info</TableHead>
                        <TableHead className="w-28 hidden md:table-cell">Phone</TableHead>
                        <TableHead className="w-24 hidden lg:table-cell text-center">Status</TableHead>
                        <TableHead className="w-24 hidden lg:table-cell text-center">Role</TableHead>
                        <TableHead className="w-20 text-right"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => {
                        const address = `${user.streetAddress}, ${user.city}, ${user.state}`;
                        const addressComponent = <Badge variant="outline">
                            <LuMap size={12} />
                            <CopyContent text={address} />
                        </Badge>;
                        const userphone = <Badge variant="outline">
                            <LuPhone size={12} />
                            <CopyContent text={user.phone} />
                        </Badge>;
                        const userInfo = `${user.firstName} ${user.lastName}`;
                        const userEmail = <Badge variant="outline">
                            <LucideMail size={12} />
                            <CopyContent text={user.email} value={`${userInfo} <${user.email}>;`} />
                        </Badge>;
                        return (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <strong className="block">{userInfo}</strong>
                                    <div className="block sm:hidden">
                                        <div>{addressComponent}</div>
                                        {userEmail}
                                    </div>
                                    <div className="block sm:hidden">
                                        {userphone}
                                    </div>
                                </TableCell>
                                <TableCell className="hidden sm:table-cell">
                                    <div>{addressComponent}</div>
                                    {userEmail}
                                    <div className="block md:hidden">
                                        {userphone}
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                    {userphone}
                                </TableCell>
                                <TableCell className="text-center hidden lg:table-cell">
                                    <Badge variant={user.isActive ? 'outline' : 'destructive'}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-center hidden lg:table-cell">
                                    <Badge variant="outline">
                                        {user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/users/${user.id}`}>
                                        <Button variant="secondary" size="sm" className="border">
                                            <EyeIcon size={16} />
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </>
    )
}

export default UserList