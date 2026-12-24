import { useEffect, useState } from "react";
import { Moon, Sparkles, Brain, TrendingUp, Mic, Shield, ArrowRight, Star, ChevronRight, HelpCircle, ChevronDown, Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { useNavigate } from "@/lib/router-compat";
import { GooglePlayBadge } from "@/components/GooglePlayBadge";
import { HeroVideo } from "@/components/HeroVideo";
import { cn } from "@/lib/utils";

const JSON_LD_ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Dreamiric",
  url: "https://dreamiric.lovable.app",
  logo: "https://dreamiric.lovable.app/pwa-icon-512.png",
  description: "AI-powered dream journal with Jungian depth analysis.",
  sameAs: [],
};

const JSON_LD_APP = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Dreamiric",
  url: "https://dreamiric.lovable.app",
  applicationCategory: "HealthApplication",
  operatingSystem: "All",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
  description:
    "Record dreams via text or voice. Get Jungian depth analysis, uncover archetypes, and discover recurring patterns in your subconscious.",
  featureList: [
    "Voice-to-dream transcription",
    "Jungian depth analysis",
    "Recurring pattern discovery",
    "Private & encrypted",
  ],
  screenshot: "https://dreamiric.lovable.app/og-image.png",
};

const FAQS = [
  { q: "Is Dreamiric free to use?", a: "Yes! You can record up to 10 dreams for free. Upgrade to Pro for unlimited entries, full pattern analysis, and AI dream chat." },
  { q: "How does the AI analyse my dreams?", a: "Our AI uses principles from Jungian depth psychology to identify archetypes, emotional themes, and symbolic patterns unique to your dream content." },
  { q: "Can I record dreams with my voice?", a: "Absolutely. Tap the microphone icon right after waking and speak your dream. Our transcription captures every detail before it fades." },
  { q: "Are my dreams private?", a: "Yes. Your dreams are encrypted and stored securely. Only you can access them — we never read, share, or sell your data." },
  { q: "What are dream patterns?", a: "Patterns are recurring symbols, emotions, or themes that appear across multiple dreams. Tracking them helps you understand deeper aspects of your subconscious." },
  { q: "Do I need to remember the full dream?", a: "Not at all. Even fragments, emotions, or single images are valuable. The more you log, the more patterns emerge over time." },
];

const JSON_LD_FAQ = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const FEATURES = [
  {
    icon: Brain,
    title: "Jungian Depth Analysis",
    description: "Our AI interprets symbols, archetypes, and emotional themes rooted in depth psychology.",
    gradient: "from-primary/20 to-primary/5",
    iconColor: "text-primary",
  },
  {
    icon: Mic,
    title: "Voice-to-Dream",
    description: "Speak your dream right after waking — our transcription captures every detail before it fades.",
    gradient: "from-accent/20 to-accent/5",
    iconColor: "text-accent",
  },
  {
    icon: TrendingUp,
    title: "Pattern Discovery",
    description: "Recurring symbols, emotional arcs, and hidden connections emerge as your journal grows.",
    gradient: "from-primary/15 to-accent/10",
    iconColor: "text-primary",
  },
  {
    icon: Shield,
    title: "Private & Encrypted",
    description: "Your dreams are yours alone. End-to-end privacy ensures no one else can read them.",
    gradient: "from-muted to-secondary/50",
    iconColor: "text-foreground",
  },
];

const STEPS = [
  { step: "01", title: "Record", description: "Type or speak your dream the moment you wake up." },
  { step: "02", title: "Analyse", description: "AI uncovers archetypes, symbols, and emotional undertones." },
  { step: "03", title: "Discover", description: "Track recurring patterns and deepen self-understanding." },
];

const TESTIMONIALS = [
  { name: "Anya R.", text: "I never realised how often water appeared in my dreams until Dreamiric showed me. Now I understand my anxiety patterns.", stars: 5 },
  { name: "Marcus L.", text: "The voice recording feature is a game-changer. I capture so much more detail right after waking.", stars: 5 },
  { name: "Priya K.", text: "Beautiful app. The Jungian analysis feels thoughtful and insightful, not generic.", stars: 5 },
];

export default function Landing() {
  const navigate = useNavigate();

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const scripts = [
      { id: "ld-org", data: JSON_LD_ORG },
      { id: "ld-app", data: JSON_LD_APP },
      { id: "ld-faq", data: JSON_LD_FAQ },
    ].map(({ id, data }) => {
      const el = document.createElement("script");
      el.type = "application/ld+json";
      el.text = JSON.stringify(data);
      el.id = id;
      document.head.appendChild(el);
      return id;
    });

    return () => {
      scripts.forEach((id) => document.getElementById(id)?.remove());
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[15%] w-[500px] h-[500px] rounded-full bg-primary/[0.04] blur-[100px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full bg-accent/[0.04] blur-[100px]" />
        <div className="absolute top-[60%] left-[60%] w-[300px] h-[300px] rounded-full bg-primary/[0.03] blur-[80px]" />
      </div>

      <HeroVideo />

      {/* ── NAV ── */}
      <nav className="relative z-20 flex items-center justify-between max-w-6xl mx-auto px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Moon className="w-4.5 h-4.5 text-primary" />
          </div>
          <span className="font-display text-lg font-semibold text-foreground tracking-tight">Dreamiric</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            to="/blog"
            className="rounded-lg px-3 py-2 font-body text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Blog
          </Link>
          <Button
            variant="ghost"
            onClick={() => navigate("/auth")}
            className="font-body text-sm text-muted-foreground hover:text-foreground"
          >
            Sign In
          </Button>
          <Button
            onClick={() => navigate("/auth")}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-body text-sm rounded-xl px-5"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-16 pb-20 md:pt-24 md:pb-28 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-dream-in">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-body font-medium text-primary">AI-Powered Dream Journal</span>
        </div>

        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-6 animate-dream-in" style={{ animationDelay: "100ms" }}>
          Decode Your
          <br />
          <span className="text-dream">Subconscious Mind</span>
        </h1>

        <p className="max-w-2xl mx-auto text-base md:text-lg text-muted-foreground font-body leading-relaxed mb-10 animate-dream-in" style={{ animationDelay: "200ms" }}>
          Record your dreams through text or voice, receive Jungian depth analysis, and uncover recurring patterns that reveal who you truly are.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-dream-in" style={{ animationDelay: "300ms" }}>
          <Button
            onClick={() => navigate("/auth")}
            size="lg"
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-8 py-6 font-body font-semibold text-base shadow-dream transition-all hover:scale-[1.03] active:scale-[0.98]"
          >
            Start Your Journal — Free
            <ArrowRight className="w-4 h-4" />
          </Button>
          <span className="text-xs text-muted-foreground font-body">No credit card required</span>
        </div>
        <GooglePlayBadge className="mt-6 animate-dream-in" />

        {/* Hero visual — floating moon card */}
        <div className="relative mt-16 md:mt-20 mx-auto max-w-3xl animate-dream-in" style={{ animationDelay: "400ms" }}>
          <div className="rounded-3xl bg-card/80 border border-border/50 backdrop-blur-xl p-6 md:p-10 shadow-card">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 pulse-glow">
                <Moon className="w-8 h-8 md:w-10 md:h-10 text-primary float" />
              </div>
              <div className="text-left space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-semibold text-foreground">Last night's dream</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-body font-medium bg-accent/15 text-accent border border-accent/25">Anxiety</span>
                </div>
                <p className="text-sm text-muted-foreground font-body leading-relaxed italic">
                  "I was in a vast library where the books kept rearranging themselves. Every time I found the right shelf, the book I needed had moved…"
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Library", "Searching", "Transformation"].map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg text-[11px] font-body font-medium bg-secondary text-secondary-foreground border border-border/50">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Glow under card */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-8 bg-primary/10 blur-2xl rounded-full" />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Everything Your Dreams Need
          </h2>
          <p className="text-muted-foreground font-body max-w-lg mx-auto">
            From capture to insight — a complete toolkit for understanding your inner world.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={cn(
                "group rounded-2xl p-6 space-y-4 border border-border/40 bg-card/50 backdrop-blur-xs",
                "hover:border-primary/30 hover:shadow-glow transition-all duration-300 hover:-translate-y-1",
                "animate-dream-in"
              )}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br", f.gradient)}>
                <f.icon className={cn("w-5 h-5", f.iconColor)} />
              </div>
              <h3 className="font-display text-base font-semibold text-foreground">{f.title}</h3>
              <p className="text-sm text-muted-foreground font-body leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Three Steps to Self-Discovery
          </h2>
          <p className="text-muted-foreground font-body max-w-md mx-auto">
            A simple ritual that grows deeper with every entry.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((s, i) => (
            <div key={s.step} className="relative text-center space-y-4 animate-dream-in" style={{ animationDelay: `${i * 150}ms` }}>
              <div className="font-display text-5xl font-bold text-primary/15">{s.step}</div>
              <h3 className="font-display text-xl font-semibold text-foreground -mt-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground font-body leading-relaxed">{s.description}</p>
              {i < STEPS.length - 1 && (
                <ChevronRight className="hidden md:block absolute top-8 -right-6 w-5 h-5 text-primary/20" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Dreamers Love It
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={t.name}
              className="rounded-2xl bg-card/60 border border-border/40 backdrop-blur-xs p-6 space-y-4 animate-dream-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex gap-0.5">
                {Array.from({ length: t.stars }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 text-accent fill-accent" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground font-body leading-relaxed italic">"{t.text}"</p>
              <p className="text-xs font-body font-semibold text-foreground">{t.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-body font-medium text-primary">FAQ</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <button
              key={i}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              className="w-full text-left rounded-2xl bg-card/60 border border-border/40 backdrop-blur-xs p-5 transition-all hover:border-primary/30 animate-dream-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-sm md:text-base font-semibold text-foreground">{faq.q}</h3>
                <ChevronDown className={cn("w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-200", openFaq === i && "rotate-180")} />
              </div>
              {openFaq === i && (
                <p className="mt-3 text-sm text-muted-foreground font-body leading-relaxed border-t border-border/30 pt-3">
                  {faq.a}
                </p>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 mb-4">
            <Zap className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs font-body font-medium text-accent">Limited-Time Offer</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Simple, Transparent Pricing
          </h2>
          <p className="text-muted-foreground font-body max-w-md mx-auto">
            Start free. Upgrade when you're ready to go deeper.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Free Plan */}
          <div className="rounded-2xl bg-card/60 border border-border/40 backdrop-blur-xs p-8 space-y-6 animate-dream-in">
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground">Free</h3>
              <p className="text-sm text-muted-foreground font-body mt-1">Perfect for getting started</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-4xl font-bold text-foreground">₹0</span>
              <span className="text-sm text-muted-foreground font-body">/forever</span>
            </div>
            <ul className="space-y-3">
              {["Up to 10 dream entries", "Basic AI analysis", "Voice recording", "Pattern preview at 7 dreams"].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm font-body text-muted-foreground">
                  <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              onClick={() => navigate("/auth")}
              variant="outline"
              className="w-full rounded-xl py-5 font-body font-semibold border-border/60 hover:border-primary/40"
            >
              Get Started Free
            </Button>
          </div>

          {/* Pro Plan */}
          <div className="relative rounded-2xl bg-gradient-to-br from-primary/10 via-card to-accent/5 border-2 border-primary/30 backdrop-blur-xs p-8 space-y-6 animate-dream-in shadow-glow" style={{ animationDelay: "100ms" }}>
            <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-primary text-primary-foreground text-[11px] font-body font-semibold">
              Most Popular
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground">Pro</h3>
              <p className="text-sm text-muted-foreground font-body mt-1">For serious dreamers</p>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-foreground">₹99</span>
                <span className="text-sm text-muted-foreground font-body">/month</span>
              </div>
              <p className="text-xs text-accent font-body mt-1.5 font-medium">
                Or ₹999/year (₹83/mo) — save 30%
              </p>
            </div>
            <ul className="space-y-3">
              {["Unlimited dream entries", "Full Jungian depth analysis", "Complete pattern analytics", "AI dream chat", "Priority support"].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm font-body text-foreground">
                  <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              onClick={() => navigate("/auth")}
              className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl py-5 font-body font-semibold shadow-dream transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              Upgrade to Pro
            </Button>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="rounded-3xl bg-gradient-to-br from-primary/10 via-card to-accent/5 border border-primary/15 p-10 md:p-16 space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto pulse-glow">
            <Moon className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-display text-2xl md:text-4xl font-bold text-foreground">
            Begin Decoding Your Dreams Tonight
          </h2>
          <p className="text-muted-foreground font-body max-w-md mx-auto">
            Join thousands of dreamers uncovering the hidden language of their subconscious. Free to start, no credit card needed.
          </p>
          <Button
            onClick={() => navigate("/auth")}
            size="lg"
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-10 py-6 font-body font-semibold text-base shadow-dream transition-all hover:scale-[1.03] active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            Start Free Journal
          </Button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 border-t border-border/30 py-8 mt-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-primary" />
            <span className="font-display text-sm font-semibold text-foreground">Dreamiric</span>
          </div>
          <p className="text-xs text-muted-foreground font-body">
            © {new Date().getFullYear()} Dreamiric. Your dreams, your insights, your privacy.
            <Link to="/blog" className="ml-2 underline underline-offset-2 hover:text-foreground">
              Blog
            </Link>
            <a href="/privacy" className="ml-2 underline underline-offset-2 hover:text-foreground">
              Privacy Policy
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
