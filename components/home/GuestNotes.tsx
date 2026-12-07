"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Review } from "@/lib/googleReviews";
import ReviewText from "@/components/ReviewText";
import SectionCurve from "@/components/ui/SectionCurve";
import { useAutoRotate } from "@/lib/useAutoRotate";

export default function GuestNotes({
  reviews,
  googleMapsUrl,
}: {
  reviews: Review[];
  googleMapsUrl?: string | null;
}) {
  const reduce = useReducedMotion();
  const list = reviews.length > 0 ? reviews : [];
  const { index: active, select, advance, swipeProps } = useAutoRotate(
    list.length,
    0,
    reduce,
  );

  // The deck is a stack of absolutely positioned cards. Let the container take
  // the active card's real height so expanding a long note pushes the controls
  // down instead of covering them.
  const deckRef = useRef<HTMLDivElement>(null);
  const [deckHeight, setDeckHeight] = useState(330);

  useEffect(() => {
    const card = deckRef.current?.querySelector<HTMLElement>(
      `[data-review-index="${active}"]`,
    );
    if (!card) return;

    // Leave room for the stacked cards offset behind the active one.
    const sync = () => setDeckHeight(Math.max(card.offsetHeight + 60, 330));
    sync();

    const observer = new ResizeObserver(sync);
    observer.observe(card);
    return () => observer.disconnect();
  }, [active, list.length]);

  return (
    <section
      className="relative isolate overflow-hidden surface-warm-2 py-16 text-ink md:py-20"
      aria-labelledby="reviews-heading"
    >
      <SectionCurve tone="paper" variant={1} />
      <div className="shell">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <div className="flex items-center gap-3" data-reveal="fade">
              <span className="block h-[2px] w-8 bg-crimson" />
              <span className="eyebrow text-crimson" style={{ fontSize: "0.95rem", fontWeight: 800, letterSpacing: "0.14em" }}>Guest notes</span>
            </div>
            <h3
              id="reviews-heading"
              className="mt-5 text-[clamp(2.2rem,3.4vw,3.4rem)] font-bold leading-[0.96] tracking-[-0.04em]"
              data-reveal
            >
              What our guests say.
            </h3>
          </div>
          <p
            className="max-w-sm text-[0.95rem] leading-[1.65] text-ink/70 md:col-span-4 md:col-start-9"
            data-reveal="fade"
          >
            Notes from people who stayed.
          </p>
        </div>

        {/* Controls sit above the card so expanding a long note cannot push
            them out of view. */}
        <div className="flex flex-col">
        {/* Testimonial deck */}
        <div
          ref={deckRef}
          className="relative order-2 mx-auto mt-4 w-full max-w-[480px] touch-pan-y transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ height: deckHeight }}
          aria-live="polite"
          data-reveal="zoom"
          {...swipeProps}
        >
          {list.length === 0 ? (
            <div className="mx-auto w-[min(92vw,440px)] rounded-2xl border border-line bg-paper p-6 text-center shadow-[0_20px_60px_rgba(42,26,14,0.12)]">
              <p className="font-display text-[1.25rem] font-bold tracking-[-0.02em]">
                Guest notes are being collected.
              </p>
              <p className="mt-3 text-[0.9rem] leading-[1.7] text-ink/65">
                Stay with us and leave the first one.
              </p>
            </div>
          ) : (
            list.map((review, i) => {
              const offset = (i - active + list.length) % list.length;
              const isActive = offset === 0;
              return (
                <motion.article
                  key={`${review.name}-${i}`}
                  data-review-index={i}
                  inert={!isActive}
                  className="absolute inset-x-0 top-0 mx-auto w-[min(92vw,440px)] origin-top rounded-2xl border border-line bg-paper p-6 shadow-[0_26px_70px_rgba(42,26,14,0.16)]"
                  style={{
                    transformStyle: "preserve-3d",
                    pointerEvents: isActive ? "auto" : "none",
                  }}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: offset * 18,
                    scale: 1 - offset * 0.06,
                    zIndex: list.length - offset,
                  }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[13px] tracking-[0.18em] text-crimson"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {"★".repeat(review.rating)}
                      <span className="text-ink/15">{"★".repeat(5 - review.rating)}</span>
                    </span>
                    <span className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-stone">
                      {review.date}
                    </span>
                  </div>
                  {review.title ? (
                    <h3 className="mt-4 font-display text-[1.12rem] font-bold leading-[1.15] tracking-[-0.03em]">
                      {review.title}
                    </h3>
                  ) : null}
                  <ReviewText
                    body={review.body}
                    className={`${review.title ? "mt-3" : "mt-4"} text-[0.86rem] leading-[1.65] text-ink/70`}
                  />
                  <div className="mt-5 flex items-center justify-between border-t border-line pt-3">
                    <p className="text-[0.82rem] font-medium">{review.name}</p>
                    {review.from ? (
                      <p className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-stone">
                        {review.from}
                      </p>
                    ) : null}
                  </div>
                </motion.article>
              );
            })
          )}
        </div>

        {list.length > 1 ? (
          <div className="relative z-10 order-1 mt-8 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => advance(-1)}
              aria-label="Previous review"
              className="grid h-11 w-11 place-items-center rounded-full text-ink/55 transition-colors hover:bg-ink/5 hover:text-crimson"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M10 3 5 8l5 5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              {list.map((review, i) => (
                <button
                  key={`${review.name}-dot-${i}`}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={`Show review ${i + 1}`}
                  aria-current={i === active}
                  className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${
                    i === active ? "" : "hover:bg-ink/5"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      i === active ? "w-7 bg-crimson" : "w-1.5 bg-ink/20"
                    }`}
                  />
                </button>
              ))}
            </div>

            <span
              aria-hidden="true"
              className="min-w-[3.5rem] text-center text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-stone sm:hidden"
            >
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(list.length).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={() => advance(1)}
              aria-label="Next review"
              className="grid h-11 w-11 place-items-center rounded-full text-ink/55 transition-colors hover:bg-ink/5 hover:text-crimson"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m6 3 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        ) : null}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="max-w-md text-[0.6rem] font-semibold uppercase leading-[1.9] tracking-[0.14em] text-stone">
            Notes left by guests who stayed with us.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {googleMapsUrl ? (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-line text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-crimson"
              >
                Reviews from Google ↗
              </a>
            ) : null}
            <Link
              href="/reviews"
              className="link-line text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-crimson"
            >
              All reviews
            </Link>
            <Link
              href="/reviews#write"
              className="link-line text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-crimson"
            >
              Leave a note →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
