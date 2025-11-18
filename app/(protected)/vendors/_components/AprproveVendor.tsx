"use client";
import { setVendorApproval } from '@/actions/vendor';
import { Button } from '@/components/ui/button'
import React, { useState } from 'react'
import toast from 'react-hot-toast';

const ApproveVendor = ({ profileId, currentStatus }: { profileId: number, currentStatus: boolean }) => {
    const [isApproved, setIsApproved] = useState(currentStatus);
    const handleApprove = async (e: React.MouseEvent<HTMLButtonElement>) => {
        const target = e.target as HTMLButtonElement;
        target.disabled = true;
        await setVendorApproval(profileId, !isApproved);
        toast.success(`Vendor ${isApproved ? "disapproved" : "approved"} successfully`);
        setIsApproved(prevStatus => !prevStatus);
        target.disabled = false;
    }

    return (
        <Button onClick={handleApprove} size="xs" variant={isApproved ? "destructive" : "green"}>
            {isApproved ? "Disapprove" : "Approve"} Vendor
        </Button>
    )
}

export default ApproveVendor