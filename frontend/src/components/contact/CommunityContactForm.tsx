"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormFields";
import { ApiError, clientRequest } from "@/lib/api";
import type { CreateMessageResponse } from "@/types/api";

const contactSchema = z
  .object({
    messageType: z.enum(["contact", "volunteer"]),
    name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে।").max(120),
    phone: z.string().max(40).optional(),
    email: z.string().max(254).optional(),
    body: z.string().trim().min(5, "কমপক্ষে ৫ অক্ষরের বার্তা লিখুন।").max(3000),
  })
  .refine((d) => Boolean(d.phone?.trim() || d.email?.trim()), {
    message: "যোগাযোগের জন্য মোবাইল নম্বর অথবা ইমেইল দিন।",
    path: ["phone"],
  });

type ContactFormValues = z.infer<typeof contactSchema>;

export function CommunityContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      messageType: "contact",
      name: "",
      phone: "",
      email: "",
      body: "",
    },
  });

  async function onSubmit(values: ContactFormValues) {
    try {
      const res = await clientRequest<CreateMessageResponse>("/api/messages", {
        method: "POST",
        body: JSON.stringify({
          name: values.name,
          phone: values.phone?.trim() || undefined,
          email: values.email?.trim() || undefined,
          message_type: values.messageType,
          body: values.body,
        }),
      });
      toast.success(res.message_bn || "বার্তা সফলভাবে পাঠানো হয়েছে!");
      reset();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "বার্তা পাঠাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <FieldLabel htmlFor="c-type" required>
          বার্তার ধরন
        </FieldLabel>
        <Select id="c-type" {...register("messageType")}>
          <option value="contact">সাধারণ যোগাযোগ</option>
          <option value="volunteer">স্বেচ্ছাসেবক হতে চাই</option>
        </Select>
      </div>

      <div>
        <FieldLabel htmlFor="c-name" required>
          আপনার নাম
        </FieldLabel>
        <Input id="c-name" {...register("name")} placeholder="পূর্ণ নাম লিখুন" />
        {errors.name && (
          <p className="mt-1 text-xs font-bold text-[#991B1B]">{errors.name.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="c-phone">মোবাইল নম্বর</FieldLabel>
          <Input id="c-phone" {...register("phone")} placeholder="01XXXXXXXXX" />
          {errors.phone && (
            <p className="mt-1 text-xs font-bold text-[#991B1B]">{errors.phone.message}</p>
          )}
        </div>
        <div>
          <FieldLabel htmlFor="c-email">ইমেইল ঠিকানা</FieldLabel>
          <Input id="c-email" type="email" {...register("email")} placeholder="name@example.com" />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="c-body" required>
          বার্তা
        </FieldLabel>
        <Textarea
          id="c-body"
          {...register("body")}
          placeholder="আপনার পরামর্শ, প্রশ্ন বা সহায়তার প্রয়োজন সম্পর্কে লিখুন..."
        />
        {errors.body && (
          <p className="mt-1 text-xs font-bold text-[#991B1B]">{errors.body.message}</p>
        )}
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান"}
      </Button>
    </form>
  );
}
