import badge from "@/assets/google-play-badge.png.asset.json";
import { GOOGLE_PLAY_LIVE, GOOGLE_PLAY_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Google's official "Get it on Google Play" badge, linking to the Android app.
 * Renders nothing until GOOGLE_PLAY_LIVE is turned on in src/lib/site.ts.
 */
export function GooglePlayBadge({
  className,
  live = GOOGLE_PLAY_LIVE,
}: {
  className?: string;
  live?: boolean;
}) {
  if (!live) return null;
  return (
    <a
      href={GOOGLE_PLAY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-block rounded-lg transition-opacity hover:opacity-90",
        className,
      )}
    >
      <img
        src={badge.url}
        alt="Get it on Google Play"
        width={646}
        height={250}
        loading="lazy"
        className="h-16 w-auto"
      />
    </a>
  );
}
