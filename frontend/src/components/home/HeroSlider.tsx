"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { buttonClasses } from "@/components/ui/Button";
import { safeUrl } from "@/lib/format";
import type { HeroSlideSetting } from "@/types/api";

const SLIDE_IMAGES = [
  "/images/hero-1.jpg",
  "/images/hero-2.jpg",
  "/images/hero-3.jpg",
];

export function HeroSlider({ slides }: { slides: HeroSlideSetting[] }) {
  const safeSlides =
    slides.length > 0
      ? slides.slice(0, 5)
      : [
          {
            title_bn: "একসাথে গড়ি সহমর্মিতার বাংলাদেশ",
            subtitle_bn:
              "প্রতিটি অনুদানের স্বচ্ছ হিসাব ও মাঠপর্যায়ের প্রতিবেদন সবার জন্য উন্মুক্ত।",
            cta_label_bn: "অনুদান দিন",
            cta_href: "/donate",
          },
        ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (safeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safeSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [safeSlides.length]);

  const current = safeSlides[index % safeSlides.length];
  const imgSrc =
    safeUrl(current.image_url) || SLIDE_IMAGES[index % SLIDE_IMAGES.length];
  const ctaHref = safeUrl(current.cta_href) || "/donate";

  const goPrev = () =>
    setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % safeSlides.length);

  return (
    <section
      aria-label="প্রধান স্লাইডার"
      className="relative w-full overflow-hidden bg-[#063724]"
    >
      <div className="relative h-[410px] w-full sm:h-[460px] lg:h-[520px]">
        <img
          src={imgSrc}
          alt={current.title_bn}
          className="h-full w-full object-cover object-center transition-opacity duration-500"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#063724]/92 via-[#063724]/60 to-[#063724]/30"
          aria-hidden="true"
        />

        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="max-w-2xl space-y-4 text-white">
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {current.title_bn}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              {current.subtitle_bn}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={ctaHref}
                className={buttonClasses("primary", "lg", "border-white/25")}
              >
                {current.cta_label_bn || "অনুদান দিন"}
              </Link>
              <Link
                href="/transparency"
                className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-white/70 bg-white/10 px-6 py-3 text-base font-bold text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#063724]"
              >
                স্বচ্ছতা খাতা
              </Link>
            </div>
          </div>
        </div>

        {safeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="আগের স্লাইড"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#063724]/60 text-white hover:bg-[#0B6B46] sm:inline-flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="পরের স্লাইড"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#063724]/60 text-white hover:bg-[#0B6B46] sm:inline-flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-14 right-4 flex items-center gap-2 sm:bottom-16 sm:right-8 lg:bottom-20">
              {safeSlides.map((slide, idx) => (
                <button
                  key={`${slide.title_bn}-${idx}`}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`স্লাইড ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === index
                      ? "w-8 bg-white"
                      : "w-2.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
