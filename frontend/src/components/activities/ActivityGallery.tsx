import { safeUrl } from "@/lib/format";

export function ActivityGallery({
  urls,
  title,
}: {
  urls: string[];
  title: string;
}) {
  const validUrls = urls
    .map((u) => safeUrl(u))
    .filter((u): u is string => u !== null);

  if (validUrls.length === 0) return null;

  return (
    <section aria-label="কার্যক্রমের ছবি" className="space-y-3">
      <h2 className="text-xl font-bold text-[#141917]">ছবির গ্যালারি</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {validUrls.map((src, idx) => (
          <figure
            key={`${src}-${idx}`}
            className="overflow-hidden rounded-lg border border-[#D5DBD7] bg-[#EDF6F2]"
          >
            <img
              src={src}
              alt={`${title} - ছবি ${idx + 1}`}
              className="aspect-[4/3] w-full object-cover"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
