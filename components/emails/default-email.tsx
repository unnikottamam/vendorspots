import { defaultEmailSchema } from '@/validationSchemas/email';
import React from 'react';
import { z } from 'zod';

const DefaultEmail = ({ emailData }: { emailData: z.infer<typeof defaultEmailSchema> }) => {
    return (
        <div>{emailData.content}</div>
    )
};

export default DefaultEmail;