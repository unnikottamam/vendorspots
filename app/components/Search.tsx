"use client";
import React from 'react';
import { SlMagnifier } from "react-icons/sl";
import { Input } from '@/components/ui/input';
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from 'use-debounce';

const Search = ({ placeholder }: { placeholder: string }) => {
    const searchParams = useSearchParams();
    const pathName = usePathname();
    const { replace } = useRouter();
    const handleSearch = useDebouncedCallback((query: string) => {
        const params = new URLSearchParams(searchParams);
        if (query) {
            params.set('query', query);
        } else {
            params.delete('query');
        }
        replace(`${pathName}?${params.toString()}`);
    }, 300);

    return (
        <div className="flex relative">
            <label htmlFor="search" className="sr-only">Search</label>
            <SlMagnifier className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400 z-0" />
            <Input
                type="text"
                name="search"
                placeholder={placeholder}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 z-10 bg-transparent shadow-lg"
                defaultValue={searchParams.get('query')?.toString()}
            />
        </div>
    )
}

export default Search