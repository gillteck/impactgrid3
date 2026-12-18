import { useEffect, useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, ArrowLeft, ArrowRight, ArrowDown, Pause, Play } from "lucide-react";
import { Button } from "./ui/button";
import { homeSlidesQuery } from "@/lib/content-queries";
import { CAROUSEL_INTERVAL } from "@/lib/inquiry";
import { motion } from "@/lib/motion";

const imageDescriptions = [
  "A Ugandan multimedia crew filming, photographing and editing above Kampala",
  "Ugandan digital marketers reviewing campaign results in a Kampala studio",
  "A Ugandan facilitator leading a professional training workshop in Kampala",
  "Ugandan consultants discussing organisational strategy in a Kampala boardroom",
  "A Ugandan field researcher interviewing a vendor at a Kampala market",
  "Ugandan data analysts studying charts and a map of Uganda",
];

export function HeroCarousel() {
  const { data: slides } = useSuspenseQuery(homeSlidesQuery);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [previous, setPrevious] = useState<number | null>(null);
  const [sequence, setSequence] = useState(0);
  const [progressRun, setProgressRun] = useState(0);
  const activeIndex = useRef(0);
  const touch = useRef(0);
  const slide = slides[index] ?? slides[0];
  const select = (next: number) => {
    if (next === activeIndex.current || !slides.length) return;
    setPrevious(activeIndex.current);
    activeIndex.current = next;
    setIndex(next);
    setSequence((value) => value + 1);
  };
  const move = (direction: number) => {
    select((activeIndex.current + direction + slides.length) % slides.length);
    setPaused(true);
  };
  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const timer = setInterval(() => select((activeIndex.current + 1) % slides.length), CAROUSEL_INTERVAL);
    return () => clearInterval(timer);
  }, [paused, slides.length, sequence]);
  useEffect(() => {
    if (previous === null) return;
    const timer = setTimeout(() => setPrevious(null), motion.hero);
    return () => clearTimeout(timer);
  }, [previous, sequence]);
  if (!slide) return null;
  return (
    <section
      className="hero corporate-hero"
      aria-label="Impact Grid professional solutions"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      onTouchStart={(e) => {
        touch.current = e.touches[0]?.clientX ?? 0;
      }}
      onTouchEnd={(e) => {
        const distance = (e.changedTouches[0]?.clientX ?? 0) - touch.current;
        if (Math.abs(distance) > 50) move(distance < 0 ? 1 : -1);
      }}
    >
      {slides.map((s, i) => (
        <img
          key={s.id}
          src={s.image_url}
          alt={imageDescriptions[i] ?? "Impact Grid professional collaboration"}
          className={`hero-photo ${i === index ? "visible" : i === previous ? "departing" : ""}`}
          fetchPriority={i === 0 ? "high" : "auto"}
          loading={i === 0 ? "eager" : "lazy"}
          width={1600}
          height={1000}
        />
      ))}
      <div className="container-wide hero-content">
        <div className="eyebrow hero-copy-reveal" key={`label-${sequence}`}>{slide.eyebrow}</div>
        <h1 className="hero-heading-reveal" key={`title-${sequence}`}>
          {slide.title}
          <br />
          <em className="hero-title-line hero-title-highlight">{slide.highlight}</em>
        </h1>
        <p className="hero-description">{slide.description}</p>
        <div className="hero-ctas">
          <Button variant="brand" asChild>
            <Link to="/services">
              EXPLORE OUR SERVICES <ArrowUpRight />
            </Link>
          </Button>
          <Button variant="cinematic" asChild>
            <Link to="/contact">
              PARTNER WITH US <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
      <div className="container-wide hero-bottom">
        <div className="hero-slide-info">
          <div className="slide-count" key={`count-${sequence}`} aria-label={`Slide ${index + 1} of ${slides.length}`}
            data-number-from={previous !== null ? String(previous + 1).padStart(2, "0") : "01"}
            data-number-to={String(index + 1).padStart(2, "0")}>
            {String(index + 1).padStart(2, "0")}
            <span>/ {String(slides.length).padStart(2, "0")}</span>
          </div>
          <div className="slide-dots">
            {slides.map((s, i) => (
              <Button
                key={s.id}
                variant="ghost"
                className={i === index ? "selected" : ""}
                aria-label={`Go to slide ${i + 1}`}
                aria-pressed={index === i}
                onClick={() => {
                  select(i);
                  setPaused(true);
                }}
              />
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
            onClick={() => {
              if (paused) setProgressRun((value) => value + 1);
              setPaused(!paused);
            }}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </Button>
        </div>
        <span className="scroll-caption">
          SCROLL TO DISCOVER <ArrowDown size={17} />
        </span>
        <div className="hero-arrows">
          <Button variant="ghost" aria-label="Previous slide" onClick={() => move(-1)}>
            <ArrowLeft />
          </Button>
          <Button variant="ghost" aria-label="Next slide" onClick={() => move(1)}>
            <ArrowRight />
          </Button>
        </div>
      </div>
      <div className="hero-progress" aria-hidden="true">
        <div key={`${sequence}-${progressRun}`} className={paused ? "paused" : ""} style={{ animationDuration: `${CAROUSEL_INTERVAL}ms` }} />
      </div>
    </section>
  );
}
