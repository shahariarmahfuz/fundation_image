"use client";

import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import { formatBnDate } from "@/lib/format";
import type { MessageRecord } from "@/types/api";

export function AdminMessagesClient() {
  const [items, setItems] = useState<MessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    try {
      const rows = await clientRequest<MessageRecord[]>("/api/admin/messages");
      setItems(rows);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "বার্তা লোড করা যায়নি।",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    clientRequest<MessageRecord[]>("/api/admin/messages")
      .then((rows) => {
        if (active) setItems(rows);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError ? err.message : "বার্তা লোড করা যায়নি।",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggleRead(msg: MessageRecord) {
    setError(null);
    try {
      await clientRequest(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_read: !msg.is_read }),
      });
      await loadMessages();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "অবস্থা পরিবর্তন করা যায়নি।",
      );
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#141917]">
          যোগাযোগ ও স্বেচ্ছাসেবক বার্তা
        </h1>
        <p className="text-sm text-[#4B5550]">
          আগত বার্তাগুলো পড়ুন এবং পঠিত/অপঠিত হিসেবে চিহ্নিত করুন।
        </p>
      </header>

      {error && <InlineAlert type="error" message={error} />}

      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[760px]">
          <thead>
            <tr>
              <th>তারিখ</th>
              <th>ধরন</th>
              <th>প্রেরক</th>
              <th>বার্তা</th>
              <th>অবস্থা</th>
              <th>কার্যক্রম</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#4B5550]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#4B5550]">
                  কোনো বার্তা পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              items.map((msg) => (
                <tr key={msg.id}>
                  <td className="whitespace-nowrap">
                    {formatBnDate(msg.created_at)}
                  </td>
                  <td>
                    <Badge
                      variant={
                        msg.message_type === "volunteer" ? "emerald" : "neutral"
                      }
                    >
                      {msg.message_type === "volunteer" ? "স্বেচ্ছাসেবক" : "যোগাযোগ"}
                    </Badge>
                  </td>
                  <td>
                    <div className="font-bold">{msg.name}</div>
                    {msg.phone && (
                      <div className="text-xs tabular-nums text-[#4B5550]">
                        {msg.phone}
                      </div>
                    )}
                    {msg.email && (
                      <div className="text-xs text-[#4B5550]">{msg.email}</div>
                    )}
                  </td>
                  <td className="max-w-md whitespace-pre-line">{msg.body}</td>
                  <td>
                    <Badge variant={msg.is_read ? "neutral" : "solid"}>
                      {msg.is_read ? "পঠিত" : "নতুন"}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleRead(msg)}
                    >
                      {msg.is_read ? "অপঠিত করুন" : "পঠিত করুন"}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
