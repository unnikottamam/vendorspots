"use client";

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { MessageModalProps } from '@/new-types'
import { BsEnvelope } from 'react-icons/bs'
import { LuMessageCircle } from "react-icons/lu";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from '@/components/ui/textarea'
import toast from 'react-hot-toast';
import { sendSMSSchema } from '@/validationSchemas/vendor'
import { defaultEmailSchema } from '@/validationSchemas/email';
import { sendEmail, sendSMS } from '@/actions/notification';

type SendSMSSchema = z.infer<typeof sendSMSSchema>;
type SendEmailSchema = z.infer<typeof defaultEmailSchema>;

const MessageModal = ({ modalInfo }: { modalInfo: MessageModalProps }) => {
    const [open, setOpen] = useState(false);
    const { type, userId, userName } = modalInfo;
    const isMail = type === "mail";
    const modalTitle = isMail ? "Send Email" : "Send SMS";
    const Icon = isMail ? BsEnvelope : LuMessageCircle;
    const buttonText = isMail ? "Send Email" : "Send SMS";

    const schema = isMail ? defaultEmailSchema : sendSMSSchema;
    const form = useForm<SendEmailSchema | SendSMSSchema>({
        resolver: zodResolver(schema),
        defaultValues: {}
    });

    const onSubmit = async (data: SendEmailSchema | SendSMSSchema) => {
        const response = isMail ? await sendEmail(data as SendEmailSchema, userId) : await sendSMS(data as SendSMSSchema, userId);
        if (response.error) {
            toast.error(response.error.toString());
        } else if (response.success) {
            toast.success(response.success.toString());
            form.reset();
            setOpen(prevState => !prevState);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="green" className="gap-1">
                    <Icon />
                    {buttonText}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{modalTitle}</DialogTitle>
                    <DialogDescription className="border-b pb-2">
                        {isMail
                            ? `Send an email to ${userName}`
                            : `Send an SMS to ${userName}`
                        }
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form id={isMail ? "send-email-form" : "send-sms-form"} onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
                        {isMail ? (
                            <FormField
                                control={form.control}
                                name="subject"
                                defaultValue=""
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Subject</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="Enter the subject of your email" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ) : null}
                        <FormField
                            control={form.control}
                            name="content"
                            defaultValue=""
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Message</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} placeholder="Enter your message here" rows={isMail ? 8 : 3} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" variant="destructive">
                                {buttonText}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default MessageModal