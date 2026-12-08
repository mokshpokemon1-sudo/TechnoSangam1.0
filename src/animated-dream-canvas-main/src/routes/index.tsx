import { createFileRoute } from "@tanstack/react-router";
import { Activity, ArrowRight, Camera, CircleDot, FileVideo, Radio, ShieldCheck, Sparkles } from "lucide-react";
import crowdHeatmap from "@/assets/crowd-heatmap.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CrowdSense AI | Real-time Crowd Intelligence" },
      { name: "description", content: "Privacy-first crowd detection, stable tracking, and density analytics running directly in your browser." },
      { property: "og:title", content: "CrowdSense AI | Real-time Crowd Intelligence" },
      { property: "og:description", content: "Understand movement in real time with private, browser-based crowd analytics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const trackers = [
  { id: "092", x: "20%", y: "22%", delay: "0s", size: "h-16 w-10" },
  { id: "117", x: "67%", y: "24%", delay: "1.2s", size: "h-20 w-12" },
  { id: "441", x: "78%", y: "48%", delay: ".7s", size: "h-14 w-9" },
  { id: "308", x: "48%", y: "38%", delay: "1.8s", size: "h-24 w-14" },
  { id: "614", x: "34%", y: "62%", delay: ".3s", size: "h-16 w-10" },
];

const signalPoints = ["18%", "31%", "44%", "57%", "70%", "83%"];

function Mark() {
  return (
    <span className="relative grid size-9 place-items-center rounded-md border border-luminous/30 bg-luminous/10">
      <span className="absolute h-px w-5 bg-luminous" />
      <span className="absolute h-5 w-px bg-luminous" />
      <span className="size-1.5 rounded-full bg-canvas" />
    </span>
  );
}

function Index() {
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-12">
          <a href="#top" className="flex items-center gap-3 font-display text-base font-semibold">
            <Mark />
            <span>CrowdSense <span className="text-luminous">AI</span></span>
          </a>
          <nav className="hidden items-center gap-7 sm:flex" aria-label="Main navigation">
            <a href="#technology" className="text-sm text-muted-foreground transition-colors hover:text-luminous">Technology</a>
            <a href="#inputs" className="text-sm text-muted-foreground transition-colors hover:text-luminous">Solutions</a>
          </nav>
          <a href="#technology" className="group inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover">
            Enter App <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <div className="signal-progress absolute inset-x-0 bottom-0 h-px" />
      </header>

      <main id="top">
        <section className="relative flex min-h-[92vh] flex-col justify-end overflow-hidden pb-20 pt-32 lg:pb-24">
          <div className="grid-pattern absolute inset-0" />
          <div className="hero-vignette absolute inset-0" />
          <div className="noise-layer absolute inset-0" />
          <div className="radar-ring absolute left-[62%] top-[18%] hidden size-[34rem] rounded-full border border-luminous/10 lg:block" />
          <div className="radar-ring radar-ring-delay absolute left-[67%] top-[28%] hidden size-72 rounded-full border border-luminous/15 lg:block" />
          <div className="radar-sweep absolute left-[67%] top-[28%] hidden size-72 overflow-hidden rounded-full lg:block"><span /></div>
          <div className="scan-line absolute inset-x-0 top-0 h-px bg-luminous/50 shadow-signal" />

          <svg className="data-paths absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 1400 900" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-40 470 C 210 380, 270 540, 500 390 S 880 230, 1120 340 S 1300 500, 1460 390" />
            <path d="M80 180 C 320 280, 410 160, 650 260 S 970 500, 1240 190" />
          </svg>

          {signalPoints.map((left, index) => (
            <span key={left} className="signal-dot absolute top-[28%] hidden size-1 rounded-full bg-luminous shadow-signal lg:block" style={{ left, animationDelay: `${index * 0.65}s` }} />
          ))}

          {trackers.map((tracker) => (
            <div key={tracker.id} className={`tracker absolute hidden ${tracker.size} lg:block`} style={{ left: tracker.x, top: tracker.y, animationDelay: tracker.delay }}>
              <span className="absolute -top-5 left-0 font-mono text-[9px] text-luminous/70">TRK_{tracker.id}</span>
            </div>
          ))}

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-12">
            <div className="max-w-4xl">
              <div className="reveal reveal-1 mb-7 inline-flex items-center gap-2 rounded-full border border-luminous/20 bg-luminous/5 px-3 py-1.5 font-mono text-[10px] uppercase text-luminous">
                <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-luminous opacity-75" /><span className="relative size-1.5 rounded-full bg-luminous" /></span>
                Live network stream active
              </div>
              <p className="reveal reveal-2 mb-4 font-mono text-xs uppercase text-muted-foreground">Browser-native spatial intelligence</p>
              <h1 className="reveal reveal-3 max-w-[14ch] font-display text-5xl font-semibold leading-[0.98] sm:text-6xl lg:text-8xl">
                Intelligence at the scale of <span className="headline-signal">movement.</span>
              </h1>
              <p className="reveal reveal-4 mt-7 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Detect people, track movement, and understand crowd density in real time—privately, directly in your browser.
              </p>
              <div className="reveal reveal-5 mt-9 flex flex-wrap items-center gap-3">
                <a href="#technology" className="button-shine group relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-signal">
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /> Start detection
                </a>
                <a href="#inputs" className="inline-flex h-12 items-center rounded-md border border-border bg-surface/50 px-5 text-sm font-medium text-foreground transition hover:border-luminous/30 hover:bg-surface">Learn more</a>
              </div>
            </div>
            <div className="mt-14 flex items-center gap-6 border-t border-border/60 pt-5 font-mono text-[10px] uppercase text-muted-foreground lg:absolute lg:bottom-0 lg:right-12 lg:w-80">
              <Activity className="size-3 text-luminous" /><span>Latency 12 ms</span><span className="h-3 w-px bg-border" /><span>Stream secure</span>
            </div>
          </div>
        </section>

        <section id="technology" className="border-t border-border bg-background py-24 lg:py-32">
          <div className="mx-auto grid max-w-7xl gap-16 px-5 lg:grid-cols-[0.82fr_1.18fr] lg:px-12">
            <div className="flex flex-col justify-center">
              <span className="mb-5 font-mono text-[10px] uppercase text-luminous">01 / Processing</span>
              <h2 className="max-w-[15ch] font-display text-3xl font-medium leading-tight sm:text-4xl">Privacy by design, precision by nature.</h2>
              <p className="mt-6 max-w-lg leading-7 text-muted-foreground">The neural engine runs locally. Your video stays on your hardware while real-time insights remain fast and responsive.</p>
              <div className="mt-10 grid gap-8 sm:grid-cols-2">
                <div><div className="mb-4 h-px w-8 bg-luminous" /><h3 className="font-medium">Stable tracking</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Persistent detection through busy scenes and changing movement.</p></div>
                <div><div className="mb-4 h-px w-8 bg-luminous" /><h3 className="font-medium">Density mapping</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Live area-based estimates reveal crowd flow and hotspots.</p></div>
              </div>
            </div>

            <div className="feed-panel relative overflow-hidden rounded-lg border border-border bg-surface shadow-panel">
              <img src={crowdHeatmap} alt="Crowd density heatmap with person tracking overlays" loading="lazy" width={1200} height={800} className="aspect-[3/2] h-full w-full object-cover opacity-80 transition duration-700 hover:scale-[1.02] hover:opacity-100" />
              <div className="feed-grid absolute inset-0" />
              <div className="scan-line scan-line-fast absolute inset-x-0 top-0 h-px bg-luminous shadow-signal" />
              <div className="focus-frame absolute inset-[18%] border border-luminous/25"><span className="absolute -left-px -top-px size-5 border-l-2 border-t-2 border-luminous" /><span className="absolute -bottom-px -right-px size-5 border-b-2 border-r-2 border-luminous" /></div>
              <div className="absolute left-4 top-4 rounded-md border border-canvas/10 bg-background/85 px-3 py-2 backdrop-blur-md">
                <p className="font-mono text-[9px] uppercase text-luminous">Detection feed alpha</p><p className="mt-1 flex items-center gap-2 font-display text-lg"><span className="size-1.5 animate-pulse rounded-full bg-luminous" />47 tracked</p>
              </div>
              <div className="absolute bottom-4 right-4 rounded-md border border-canvas/10 bg-background/85 px-4 py-3 text-right backdrop-blur-md">
                <p className="font-mono text-[9px] uppercase text-luminous">Confidence</p><p className="font-display text-2xl font-semibold">99.2%</p>
              </div>
            </div>
          </div>
        </section>

        <section id="inputs" className="border-t border-border bg-surface/30 py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-12">
            <span className="font-mono text-[10px] uppercase text-luminous">02 / Connect</span>
            <div className="mt-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="font-display text-3xl font-medium sm:text-4xl">Universal input support.</h2>
              <p className="max-w-md text-muted-foreground">Move from source to insight in seconds.</p>
            </div>
            <div className="mt-14 grid border-y border-border sm:grid-cols-3">
              {[
                { n: "01", Icon: Camera, title: "Local hardware", text: "Use integrated laptop cameras and connected devices." },
                { n: "02", Icon: Radio, title: "Network streams", text: "Analyze live camera and network feeds as they happen." },
                { n: "03", Icon: FileVideo, title: "Static media", text: "Process recorded video and images with the same engine." },
              ].map(({ n, Icon, title, text }) => (
                <article key={n} className="input-item group relative overflow-hidden border-b border-border px-1 py-9 sm:border-b-0 sm:border-r sm:px-8 first:pl-0 last:border-0">
                  <span className="input-scan absolute inset-y-0 -left-12 w-12" />
                  <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-luminous">{n}</span><Icon className="size-5 text-muted-foreground transition group-hover:text-luminous" /></div>
                  <h3 className="mt-10 font-display text-xl font-medium">{title}</h3><p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="marquee-shell border-t border-border py-4" aria-label="Live capabilities">
          <div className="marquee-track flex w-max items-center gap-8 font-mono text-[10px] uppercase text-muted-foreground">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
                {['Person detection', 'Stable tracking', 'Density mapping', 'Local processing', 'Live streams'].map((item) => <span key={item} className="flex items-center gap-3 whitespace-nowrap"><Sparkles className="size-3 text-luminous" />{item}</span>)}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-12">
          <div className="flex items-center gap-2 font-display font-semibold text-foreground"><CircleDot className="size-4 text-luminous" />CrowdSense AI</div>
          <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-luminous" />Private by default. Processed locally.</div>
          <span className="font-mono text-[10px] uppercase">System ready</span>
        </div>
      </footer>
    </div>
  );
}