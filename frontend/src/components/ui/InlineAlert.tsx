import { AlertCircle, CheckCircle2 } from "lucide-react";

export function InlineAlert({
  type,
  message,
  className = "",
}: {
  type: "success" | "error" | "info";
  message: string;
  className?: string;
}) {
  const styles =
    type === "error"
      ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
      : type === "success"
        ? "border-[#0B5D44]/30 bg-[#EDF5F2] text-[#084734]"
        : "border-[#D1DBD7] bg-[#F8FAF9] text-[#17211E]";

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm leading-relaxed ${styles} ${className}`}
    >
      {type === "error" ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}
