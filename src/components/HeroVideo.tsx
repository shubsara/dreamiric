import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import introVideo from "@/assets/dreamiric-intro.mp4.asset.json";
import introPoster from "@/assets/dreamiric-intro-poster.jpg.asset.json";

/**
 * The silent intro film behind the top of the home page. It loops, can be paused,
 * and stays a still picture for visitors who prefer reduced motion.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.current?.play().catch(() => {
      // The browser refused to start it; the still picture stays and the button can start it.
    });
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  return (
    <div className="absolute inset-x-0 top-0 h-[44rem] md:h-[50rem]">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="metadata"
          poster={introPoster.url}
          width={1280}
          height={720}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="size-full object-cover"
        >
          <source src={introVideo.url} type="video/mp4" />
        </video>
        {/* Keeps the headline readable over the brighter moments and melts the film into the page. */}
        <div className="absolute inset-0 bg-background/60" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-background" />
      </div>
      <button
        type="button"
        onClick={toggle}
        className="absolute right-4 top-20 z-30 inline-flex size-10 items-center justify-center rounded-full border border-border/60 bg-background/60 text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        {playing ? (
          <Pause className="size-4" aria-hidden="true" />
        ) : (
          <Play className="size-4" aria-hidden="true" />
        )}
        <span className="sr-only">
          {playing ? "Pause background video" : "Play background video"}
        </span>
      </button>
    </div>
  );
}
