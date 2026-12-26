import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  MAIN_CAMPAIGN_BANNERS,
  SIDE_PROMO_BANNERS,
} from "../../constants/landingBanners";

const AUTO_PLAY_INTERVAL_MS = 5500;
const SWIPE_THRESHOLD_PX = 40;

export default function CampaignBannerSection({
  mainBanners = MAIN_CAMPAIGN_BANNERS,
  sideBanners = SIDE_PROMO_BANNERS,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef(null);

  const count = mainBanners.length;
  const hasMultiple = count > 1;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  const goPrev = () => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  useEffect(() => {
    if (!hasMultiple || isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTO_PLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasMultiple, isPaused, count]);

  if (count === 0 && sideBanners.length === 0) {
    return null;
  }

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current == null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX == null) return;
    const delta = touchStartXRef.current - endX;
    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      if (delta > 0) goNext();
      else goPrev();
    }
    touchStartXRef.current = null;
  };

  return (
    <section
      className="bg-[#f8f5ef] px-4 py-6 sm:px-6 sm:py-8 lg:py-10 dark:bg-[#151412]"
      aria-label="Sự kiện và ưu đãi nổi bật"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-12">
        {/* CỘT TRÁI: MAIN CAROUSEL */}
        {count > 0 && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Sự kiện và ưu đãi nổi bật"
            tabIndex={0}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="group relative h-[280px] overflow-hidden rounded-2xl border border-[#ded8ce] bg-[#121110] outline-none focus-visible:ring-2 focus-visible:ring-[#cca43b] sm:h-[360px] lg:col-span-8 lg:h-[400px] dark:border-white/10"
          >
            {mainBanners.map((banner, index) => {
              const isActive = index === safeIndex;
              return (
                <article
                  key={banner.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isActive
                      ? "pointer-events-auto z-10 opacity-100"
                      : "pointer-events-none z-0 opacity-0"
                  }`}
                >
                  <img
                    src={banner.image}
                    alt={banner.imageAlt}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding={index === 0 ? "sync" : "async"}
                    className={`absolute inset-0 h-full w-full object-cover ${
                      banner.imagePosition || "object-center"
                    } transition-transform duration-[1200ms] ease-out ${
                      isActive ? "scale-100" : "scale-105"
                    }`}
                  />

                  {/* Lớp phủ gradient tối bên trái đảm bảo tương phản WCAG */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#121110]/92 via-[#121110]/65 to-[#121110]/15" />

                  <div className="relative flex h-full flex-col justify-center px-12 py-6 sm:px-14 lg:max-w-[78%] lg:px-16">
                    <span className="mb-2.5 inline-flex w-fit items-center whitespace-nowrap rounded-full border border-[#cca43b]/45 bg-[#121110]/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e5c570] backdrop-blur-sm">
                      {banner.badge}
                    </span>

                    <h2 className="font-luxury whitespace-pre-line text-balance text-xl font-medium leading-tight text-[#fbf9f5] sm:text-3xl lg:text-[2.15rem]">
                      {banner.title}
                    </h2>

                    <p className="mt-2.5 line-clamp-2 max-w-[440px] text-pretty text-xs leading-5 text-[#dfd8cd] sm:mt-3 sm:text-sm sm:leading-6">
                      {banner.subtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-5">
                      <Link
                        to={banner.to}
                        tabIndex={isActive ? 0 : -1}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#cca43b] px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-[#151412] transition-colors hover:bg-[#e0ba56] sm:px-6 sm:py-2.5"
                      >
                        {banner.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>

                      {banner.meta && (
                        <span className="hidden text-[11px] font-medium text-[#cfc7ba] sm:inline">
                          {banner.meta}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Nút điều hướng trái / phải */}
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Banner trước"
                  className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#121110]/55 text-white backdrop-blur-md transition-all hover:border-[#cca43b] hover:bg-[#cca43b] hover:text-[#151412] sm:h-10 sm:w-10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Banner tiếp theo"
                  className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#121110]/55 text-white backdrop-blur-md transition-all hover:border-[#cca43b] hover:bg-[#cca43b] hover:text-[#151412] sm:h-10 sm:w-10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                {/* Chấm điều hướng */}
                <div className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#121110]/45 px-3 py-1.5 backdrop-blur-sm">
                  {mainBanners.map((banner, index) => {
                    const isCurrent = index === safeIndex;
                    return (
                      <button
                        key={banner.id}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`Chuyển đến banner ${index + 1}: ${banner.badge}`}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                          isCurrent
                            ? "w-7 bg-[#cca43b]"
                            : "w-2 bg-white/45 hover:bg-white/80"
                        }`}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* CỘT PHẢI: 2 BANNER PHỤ XẾP CHỒNG */}
        {sideBanners.length > 0 && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
            {sideBanners.slice(0, 2).map((banner) => (
              <Link
                key={banner.id}
                to={banner.to}
                className="group relative h-[175px] overflow-hidden rounded-2xl border border-[#ded8ce] bg-[#121110] sm:h-[185px] lg:h-full dark:border-white/10"
              >
                <img
                  src={banner.image}
                  alt={banner.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover ${
                    banner.imagePosition || "object-center"
                  } transition-transform duration-700 ease-out group-hover:scale-105`}
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#121110]/90 via-[#121110]/58 to-[#121110]/15" />

                <div className="relative flex h-full flex-col justify-center p-5 sm:p-6">
                  <span className="mb-1.5 w-fit whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.2em] text-[#e5c570]">
                    {banner.badge}
                  </span>
                  <h3 className="max-w-[270px] font-luxury whitespace-pre-line text-balance text-lg font-medium leading-snug text-[#fbf9f5] sm:text-xl">
                    {banner.title}
                  </h3>
                  <p className="mt-1.5 max-w-[260px] text-pretty text-xs text-[#d6cfc3]">
                    {banner.subtitle}
                  </p>
                  <span className="mt-3 inline-flex w-fit items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] text-[#cca43b]">
                    Khám phá
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
