import { Link } from "@tanstack/react-router";
import { Moon } from "lucide-react";
import { GooglePlayBadge } from "@/components/GooglePlayBadge";

/** Header and footer for the public reading pages (the blog). */
export function SiteHeader() {
  return (
    <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <Link to="/" className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
          <Moon className="h-4.5 w-4.5 text-primary" />
        </span>
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">
          Dreamiric
        </span>
      </Link>
      <nav className="flex items-center gap-1 sm:gap-3">
        <Link
          to="/blog"
          className="rounded-lg px-3 py-2 font-body text-sm text-muted-foreground transition-colors hover:text-foreground"
          activeProps={{ className: "text-foreground" }}
        >
          Blog
        </Link>
        <Link
          to="/auth"
          className="rounded-xl bg-primary px-4 py-2 font-body text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:px-5"
        >
          Start free
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-16 border-t border-border/30 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
        <Link to="/" className="flex items-center gap-2">
          <Moon className="h-4 w-4 text-primary" />
          <span className="font-display text-sm font-semibold text-foreground">
            Dreamiric
          </span>
        </Link>
        <GooglePlayBadge />
        <p className="text-center font-body text-xs text-muted-foreground">
          © {new Date().getFullYear()} Dreamiric.
          <Link
            to="/blog"
            className="ml-2 underline underline-offset-2 hover:text-foreground"
          >
            Blog
          </Link>
          <Link
            to="/privacy"
            className="ml-2 underline underline-offset-2 hover:text-foreground"
          >
            Privacy Policy
          </Link>
        </p>
      </div>
    </footer>
  );
}
