"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormFields";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import type { CreateMessageResponse, MessageType } from "@/types/api";

export function ContactForm({
  defaultType = "contact",
}: {
  defaultType?: MessageType;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [messageType, setMessageType] = useState<MessageType>(defaultType);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (!name.trim()) {
      setStatus({ type: "error", message: "অনুগ্রহ করে আপনার নাম লিখুন।" });
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setStatus({
        type: "error",
        message: "যোগাযোগের জন্য মোবাইল নম্বর অথবা ইমেইল ঠিকানা দিন।",
      });
      return;
    }
    if (!body.trim()) {
      setStatus({ type: "error", message: "অনুগ্রহ করে আপনার বার্তা লিখুন।" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await clientRequest<CreateMessageResponse>("/api/messages", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          message_type: messageType,
          body: body.trim(),
        }),
      });
      setStatus({ type: "success", message: res.message_bn });
      setName("");
      setPhone("");
      setEmail("");
      setBody("");
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "বার্তা পাঠাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <FieldLabel htmlFor="msg-type" required>
          বার্তার ধরন
        </FieldLabel>
        <Select
          id="msg-type"
          value={messageType}
          onChange={(e) => setMessageType(e.target.value as MessageType)}
        >
          <option value="contact">সাধারণ যোগাযোগ</option>
          <option value="volunteer">স্বেচ্ছাসেবক হিসেবে যুক্ত হতে চাই</option>
        </Select>
      </div>

      <div>
        <FieldLabel htmlFor="msg-name" required>
          আপনার নাম
        </FieldLabel>
        <Input
          id="msg-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="পূর্ণ নাম লিখুন"
          maxLength={120}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="msg-phone">মোবাইল নম্বর</FieldLabel>
          <Input
            id="msg-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            maxLength={40}
          />
        </div>
        <div>
          <FieldLabel htmlFor="msg-email">ইমেইল ঠিকানা</FieldLabel>
          <Input
            id="msg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            maxLength={254}
          />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="msg-body" required>
          বার্তা
        </FieldLabel>
        <Textarea
          id="msg-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            messageType === "volunteer"
              ? "আপনার এলাকা, পেশা এবং যেভাবে সহযোগিতা করতে চান তা লিখুন..."
              : "আপনার প্রশ্ন বা মতামত বিস্তারিত লিখুন..."
          }
          maxLength={3000}
          required
        />
      </div>

      {status && <InlineAlert type={status.type} message={status.message} />}

      <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান"}
      </Button>
    </form>
  );
}
