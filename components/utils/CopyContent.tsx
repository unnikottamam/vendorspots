"use client";

import React, { useState } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import toast from 'react-hot-toast';

const CopyContent = ({ text, value }: { text: string, value?: string }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        setCopied(true);
        toast.success('Copied to clipboard');
        setTimeout(() => {
            setCopied(false);
        }, 2000);
    };

    return (
        <CopyToClipboard text={value || text} onCopy={handleCopy}>
            <span>{text}</span>
        </CopyToClipboard>
    );
};

export default CopyContent;
