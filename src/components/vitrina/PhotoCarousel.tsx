"use client";

/* eslint-disable @next/next/no-img-element -- Supabase Storage image, same as BrandImage */
import { useRef, useState } from "react";

import type { PublicWork, WorkImage } from "@/lib/vitrina/types";

/** Moves a photo strip one photo left or right. Shared with the feed's ← / → keys. */
export function scrollPhotos(strip: Element, delta: 1 | -1) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const current = Math.round(strip.scrollLeft / strip.clientWidth);
  strip.scrollTo({ left: (current + delta) * strip.clientWidth, behavior: reduce ? "auto" : "smooth" });
}

/** One photo, whole, over a blurred copy of itself that fills the frame. */
function Photo({ image, alt, eager }: { image: WorkImage; alt: string; eager: boolean }) {
  const loading = eager ? "eager" : "lazy";
  return (
    <>
      <img
        src={image.url}
        alt=""
        aria-hidden
        loading={loading}
        draggable={false}
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
      />
      <img
        src={image.url}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={loading}
        fetchPriority={eager ? "high" : "auto"}
        draggable={false}
        className="relative h-full w-full object-contain"
      />
    </>
  );
}

/** At the first or last photo it dims but stays, so keyboard focus is never lost. */
function Arrow({ side, end, onClick }: { side: "left" | "right"; end: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={end ? undefined : onClick}
      aria-disabled={end}
      aria-label={side === "left" ? "Foto anterior" : "Foto siguiente"}
      className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-dd-cream transition-[background-color,color,opacity] hover:bg-dd-cream hover:text-dd-black aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-black/55 aria-disabled:hover:text-dd-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dd-yellow md:grid ${
        side === "left" ? "left-3" : "right-3"
      }`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={side === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}

/** The photos of one piece. More than one: a sideways strip with dots, plus arrows on desktop. */
export default function PhotoCarousel({ work, eager }: { work: PublicWork; eager: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const images: WorkImage[] = [
    { url: work.imageUrl, width: work.imageWidth, height: work.imageHeight },
    ...work.extraImages,
  ];
  if (images.length === 1) return <Photo image={images[0]} alt={work.title} eager={eager} />;

  const move = (delta: 1 | -1) => strip.current && scrollPhotos(strip.current, delta);

  return (
    <>
      <div
        ref={strip}
        data-photos
        role="group"
        aria-label={`Fotos de ${work.title}`}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth > 0) setCurrent(Math.round(scrollLeft / clientWidth));
        }}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <div key={image.url} className="relative h-full w-full shrink-0 snap-center snap-always overflow-clip">
            <Photo image={image} alt={`${work.title}, foto ${i + 1} de ${images.length}`} eager={eager && i === 0} />
          </div>
        ))}
      </div>

      <Arrow side="left" end={current === 0} onClick={() => move(-1)} />
      <Arrow side="right" end={current === images.length - 1} onClick={() => move(1)} />

      {/* On phones the feed's header pills float over the top edge: sit below them. */}
      <div className="pointer-events-none absolute inset-x-0 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] z-10 flex justify-center md:top-4">
        <p className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1.5">
          <span aria-live="polite" className="sr-only">Foto {current + 1} de {images.length}</span>
          {images.map((image, i) => (
            <span
              key={image.url}
              aria-hidden
              className={`h-2 rounded-full transition-[width,background-color] duration-200 ease-out motion-reduce:transition-none ${
                i === current ? "w-5 bg-dd-yellow" : "w-2 bg-dd-cream/70"
              }`}
            />
          ))}
        </p>
      </div>
    </>
  );
}
