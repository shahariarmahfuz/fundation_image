"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/FormFields";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import type { AuthResponse } from "@/types/api";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await clientRequest<AuthResponse>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      router.replace("/admin");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <FieldLabel htmlFor="admin-email" required>
          ইমেইল ঠিকানা
        </FieldLabel>
        <Input
          id="admin-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@bhratritya.example"
          required
        />
      </div>

      <div>
        <FieldLabel htmlFor="admin-password" required>
          পাসওয়ার্ড
        </FieldLabel>
        <Input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
      </div>

      {error && <InlineAlert type="error" message={error} />}

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? "যাচাই হচ্ছে..." : "লগইন করুন"}
      </Button>
    </form>
  );
}
