import { useState, useEffect, useRef, type FC, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { getActiveBanners, type HeroBanner } from "@/api/heroBanner.api";

function bannerCollectionPath(banner: HeroBanner): string | undefined {
  if (!banner.category) return undefined;
  const params = new URLSearchParams({ category: banner.category });
  if (banner.subCategory) params.set("subCategory", banner.subCategory);
  return `/collection?${params.toString()}`;
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

const Hero: FC = () => {
  const [slides, setSlides] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const total = slides.length;

  useEffect(() => {
    getActiveBanners()
      .then((banners) => setSlides(banners))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setActive(0);
  }, [slides]);

  // Auto-play. `active` is a dependency, so any manual change (dot click or
  // swipe) restarts the 6s timer instead of switching again right away.
  useEffect(() => {
    if (total < 2) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % total), 6000);
    return () => clearTimeout(id);
  }, [total, active]);

  // ── Swipe support (mobile) ──────────────────────────────────────────────────
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || total < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // Only count mostly-horizontal swipes of at least 40px
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    setActive((a) => (dx < 0 ? (a + 1) % total : (a - 1 + total) % total));
  };

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        className="w-full bg-deep animate-pulse"
        style={{ marginTop: "72px", aspectRatio: "16/7" }}
        aria-hidden="true"
      />
    );
  }

  // ── No banners yet — render nothing ─────────────────────────────────────────
  if (total === 0) return null;

  // ── Carousel ────────────────────────────────────────────────────────────────
  return (
    <section
      className="relative bg-deep w-full touch-pan-y"
      aria-label="Hero"
      style={{ marginTop: "72px" }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Invisible sizer — keeps the container at the image's natural height */}
      <img
        src={slides[0].imageUrl}
        alt=""
        className="w-full h-auto block invisible"
        aria-hidden="true"
      />

      {/* Slides */}
      {slides.map((slide, i) => {
        const collectionPath = bannerCollectionPath(slide);
        return (
          <div
            key={slide._id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-in-out",
              i === active
                ? "opacity-100 z-10"
                : "opacity-0 z-0 pointer-events-none",
            )}
            aria-hidden={i !== active}
          >
            {collectionPath ? (
              <Link
                to={collectionPath}
                tabIndex={i === active ? 0 : -1}
                aria-label={`Shop products${slide.title ? `: ${slide.title}` : " in this collection"}`}
                className="absolute inset-0 z-10 block"
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title ?? `Hero slide ${i + 1}`}
                  className="w-full h-full object-contain"
                  draggable={false}
                />
              </Link>
            ) : (
              <img
                src={slide.imageUrl}
                alt={`Hero slide ${i + 1}`}
                className="w-full h-full object-contain"
                draggable={false}
              />
            )}

            {/* Overlay: title / subtitle / CTA (still supported if set via API) */}
            {(slide.title || slide.subtitle || slide.ctaText) && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-end pb-16 px-8 sm:px-16 lg:px-24 z-20 bg-gradient-to-t from-deep/70 via-deep/20 to-transparent">
                <div className="max-w-2xl">
                  {slide.subtitle && (
                    <p className="font-body text-xs sm:text-sm tracking-[0.05em] uppercase text-gold mb-3">
                      {slide.subtitle}
                    </p>
                  )}
                  {slide.title && (
                    <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-light text-cream leading-tight mb-5">
                      {slide.title}
                    </h1>
                  )}
                  {slide.ctaText &&
                    (slide.ctaLink ? (
                      <Link
                        to={slide.ctaLink}
                        className="pointer-events-auto inline-flex items-center gap-2.5 px-7 py-3 bg-gold text-deep font-body text-sm tracking-[0.05em] uppercase font-medium hover:bg-gold/90 transition-colors duration-200"
                      >
                        {slide.ctaText}
                        <svg
                          viewBox="0 0 16 16"
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            d="M3 8h10M9 4l4 4-4 4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-2.5 px-7 py-3 bg-gold text-deep font-body text-sm tracking-[0.05em] uppercase font-medium">
                        {slide.ctaText}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* ── Previous/next controls (only when more than one slide) ─────────── */}
      {total > 1 && (
        <div className="absolute bottom-1 sm:bottom-3 inset-x-0 z-30 flex justify-center px-2 pointer-events-none">
          <div
            className="pointer-events-auto flex items-center justify-center"
            role="group"
            aria-label="Slide navigation"
          >
            {[
              { label: "Previous slide", step: -1 },
              { label: "Next slide", step: 1 },
            ].map(({ label, step }) => (
              <button
                key={label}
                type="button"
                onClick={() => setActive((current) => (current + step + total) % total)}
                aria-label={label}
                className="flex h-6 w-4 sm:h-8 sm:w-6 items-center justify-center bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold"
              >
                <span
                  className="block h-1.5 w-1.5 rounded-full bg-white transition-colors duration-300 ring-1 ring-black/30 shadow-[0_1px_3px_rgba(0,0,0,0.45)] hover:bg-gold sm:h-2 sm:w-2"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
