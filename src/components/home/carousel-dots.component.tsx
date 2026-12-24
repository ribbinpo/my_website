import { copy, type Locale } from "@/data/profile";
import { cn } from "@/lib/utils";

// One dot per scroll stop, named after the first slide shown there so it matches
// the carousel's position announcement. Every hit area is the same size, so the
// dots don't shift when the active one stretches into a bar. They are narrower on
// phones so six dots and the arrows share one row at 320px.
export function CarouselDots({
  locale,
  stopSlides,
  current,
  total,
  onSelect,
}: {
  locale: Locale;
  stopSlides: number[];
  current: number;
  total: number;
  onSelect: (stop: number) => void;
}) {
  const t = copy[locale];
  return (
    <div role="group" aria-label={t.chooseSlide} className="sm:-ml-gutter-xs flex flex-wrap">
      {stopSlides.map((slide, stop) => (
        <button
          key={slide}
          type="button"
          aria-label={`${t.goToSlide} ${slide + 1} ${t.of} ${total}`}
          aria-current={stop === current ? "true" : undefined}
          aria-controls="project-track"
          onClick={() => onSelect(stop)}
          className="group inline-flex h-11 w-6 sm:w-8 items-center justify-center"
        >
          {/* The border keeps the mark visible in forced-colors mode. */}
          <span
            aria-hidden="true"
            className={cn(
              "h-2.5 border transition-colors duration-100",
              stop === current
                ? "w-6 border-accent-magenta bg-accent-magenta"
                : "w-2.5 border-outline bg-outline group-hover:border-primary group-hover:bg-primary",
            )}
          />
        </button>
      ))}
    </div>
  );
}
