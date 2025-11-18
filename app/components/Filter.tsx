"use client";
import React from 'react';
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox"

const FilterComponent = ({ fields }: { fields: string[] }) => {
    const searchParams = useSearchParams();
    const pathName = usePathname();
    const { replace } = useRouter();
    const onFilterChange = (field: string, checked: boolean) => {
        const params = new URLSearchParams(searchParams);
        if (checked) {
            if (!params.has('filter')) {
                params.set('filter', field);
            } else {
                params.set('filter', `${params.get('filter')},${field}`);
            }
        } else {
            const filter = params.get('filter')?.split(',').filter(f => f !== field);
            if (filter && filter.length) {
                params.set('filter', filter.join(','));
            } else {
                params.delete('filter');
            }
        }
        replace(`${pathName}?${params.toString()}`);
    }

    return (
        <div className="flex relative space-x-2">
            {fields.map((field, index) => (
                <div key={index} className="flex items-center space-x-2">
                    <Checkbox
                        id={field}
                        name={field}
                        onCheckedChange={(checked) => onFilterChange(field, Boolean(checked))}
                        defaultChecked={searchParams.get('filter')?.split(',').includes(field)}
                    />
                    <label
                        htmlFor={field}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        {field.charAt(0).toUpperCase() + field.slice(1)}
                    </label>
                </div>
            ))}
        </div>
    )
}

export default FilterComponent