import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BusFront,
  CarFront,
  ExternalLink,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  crowdSummary,
  destinations,
  simhasthaDates,
  travelResources,
  type DestinationId,
  type TransportMode,
} from "@/lib/crowdsense-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CrowdSense | Nashik Simhastha Pilgrim Planner" },
      {
        name: "description",
        content:
          "Plan a thoughtful Nashik Simhastha visit with a schematic route map, destination guidance, and clearly labeled sample crowd readings.",
      },
      { property: "og:title", content: "CrowdSense | Nashik Simhastha Pilgrim Planner" },
      {
        property: "og:description",
        content:
          "Plan a thoughtful Nashik Simhastha visit with route guidance and clearly labeled sample crowd readings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [selectedDate, setSelectedDate] = useState(simhasthaDates[0]?.id ?? "2027-08-02");
  const [selectedDestinationId, setSelectedDestinationId] =
    useState<DestinationId>("trimbakeshwar");
  const [transportMode, setTransportMode] = useState<TransportMode>("car");
  const selectedDateOption = simhasthaDates.find((visit) => visit.id === selectedDate);
  const selectedDestination = destinations.find(
    (destination) => destination.id === selectedDestinationId,
  );

  if (!selectedDestination) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <a href="#top" className="group inline-flex items-center gap-3" aria-label="CrowdSense home">
            <span className="brand-mark" aria-hidden="true">
              <Navigation className="size-5" strokeWidth={1.7} />
            </span>
            <span>
              <span className="block font-display text-2xl leading-none">CrowdSense</span>
              <span className="mt-1 block text-[0.64rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Nashik · Maharashtra
              </span>
            </span>
          </a>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a className="nav-link" href="#live-map">Live map</a>
            <a className="nav-link" href="#sacred-places">Sacred places</a>
            <a className="nav-link" href="#travel-stay">Travel &amp; stay</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="pilgrimage-hero" aria-labelledby="page-title">
          <img
            className="pilgrimage-hero__image"
            src="/images/nashik-ghats-morning.jpg"
            alt="Pilgrims at the Godavari riverfront ghats in Nashik at sunrise"
          />
          <div className="pilgrimage-hero__veil" aria-hidden="true" />
          <div className="relative mx-auto flex min-h-[29rem] max-w-7xl items-end px-5 pb-12 pt-20 sm:px-8 md:min-h-[34rem] md:pb-16">
            <div className="max-w-3xl text-primary-foreground">
              <div className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]">
                <Sparkles className="size-4 text-saffron" aria-hidden="true" />
                <span>Visitor guide · 2027</span>
              </div>
              <h1 id="page-title" className="font-display text-6xl leading-[0.9] sm:text-7xl md:text-8xl">
                Nashik <span className="italic">Simhastha</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-primary-foreground/90 sm:text-lg">
                A considered guide to the sacred places, journeys, and gathering around the Godavari.
              </p>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-card" aria-labelledby="visit-date-title">
          <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:px-8 md:grid-cols-[1fr_1.2fr_auto] md:items-center md:gap-8 md:py-7">
            <div>
              <p className="eyebrow">Plan your visit</p>
              <h2 id="visit-date-title" className="mt-1 font-display text-3xl leading-tight">
                Choose an Amrut Snan date
              </h2>
            </div>
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground" htmlFor="visit-date">
                Visit date
              </label>
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger id="visit-date" aria-label="Choose an Amrut Snan date" className="h-12 border-border bg-background text-left">
                  <SelectValue placeholder="Choose a visit date" />
                </SelectTrigger>
                <SelectContent>
                  {simhasthaDates.map((visit) => (
                    <SelectItem key={visit.id} value={visit.id}>
                      {visit.date} · {visit.event} · {visit.place}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
                {selectedDateOption
                  ? `${selectedDateOption.day} · ${selectedDateOption.event} · ${selectedDateOption.place}`
                  : "Select a date to plan around the gathering."}
              </p>
            </div>
            <Button asChild variant="outline" className="h-11 justify-between gap-4 md:min-w-48">
              <a href="https://simhasthamahakumbh.maharashtra.gov.in/snan-calendar" target="_blank" rel="noreferrer">
                Official calendar <ExternalLink aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>

        <section className="border-b border-border bg-background" aria-label="Regional crowd-flow summary">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-7 sm:px-8 md:grid-cols-4 md:gap-8 md:py-8">
            <div>
              <p className="eyebrow">Regional flow status</p>
              <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
                <span className="flow-indicator" aria-hidden="true" />
                {crowdSummary.status}
              </p>
              <p className="mt-1 text-xs font-medium text-saffron">Illustrative demo</p>
            </div>
            <div>
              <p className="eyebrow">Flow index</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-4xl leading-none">{crowdSummary.flowIndex}</span>
                <span className="text-sm text-muted-foreground">/ 100</span>
              </div>
              <progress
                className="crowd-progress mt-3"
                max={100}
                value={crowdSummary.flowIndex}
                aria-label="Illustrative regional crowd-flow index"
              />
            </div>
            <div>
              <p className="eyebrow">Nearby sacred places</p>
              <p className="mt-2 font-display text-4xl leading-none">{destinations.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">around Nashik</p>
            </div>
            <div>
              <p className="eyebrow">Last update</p>
              <p className="mt-2 text-lg font-semibold">{crowdSummary.lastUpdated}</p>
              <p className="mt-1 text-sm text-muted-foreground">Not a live reading</p>
            </div>
          </div>
        </section>

        <section id="live-map" className="scroll-mt-6 border-b border-border bg-background" aria-labelledby="map-section-title">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Explore the region</p>
                <h2 id="map-section-title" className="mt-1 font-display text-4xl sm:text-5xl">Routes from Nashik</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                Select a sacred place to see a sample flow reading and estimated route options.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr] lg:items-stretch">
              <figure className="min-w-0">
                <div className="map-board relative aspect-[1.28] min-h-[21rem] overflow-hidden rounded-md border border-border sm:aspect-[1.55] lg:min-h-[34rem]">
                  <svg className="map-art" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
                    <path className="map-river" d="M-30 170 C130 235 220 145 355 220 S585 336 680 280 S835 205 1030 320" />
                    <path className="map-road" d="M-20 555 C145 470 265 465 500 350 S835 226 1020 135" />
                    <path className="map-road map-road--secondary" d="M205 40 C255 205 335 294 500 350 S700 535 840 690" />
                    <path className="map-route" d="M500 350 C430 320 350 250 270 210" />
                    <path className={`map-route ${selectedDestination.id === "trimbakeshwar" ? "map-route--active" : ""}`} d="M500 350 C430 320 350 250 270 210" />
                    <path className={`map-route ${selectedDestination.id === "saptashrungi" ? "map-route--active" : ""}`} d="M500 350 C415 400 290 430 170 455" />
                    <path className={`map-route ${selectedDestination.id === "shirdi" ? "map-route--active" : ""}`} d="M500 350 C600 390 700 430 770 469" />
                    <circle className="map-center-ring" cx="500" cy="350" r="37" />
                  </svg>

                  <div className="map-origin" aria-label="Nashik Kumbh center">
                    <span className="map-origin__dot" />
                    <span className="map-origin__label">Nashik Kumbh</span>
                  </div>

                  {destinations.map((destination) => {
                    const active = selectedDestination.id === destination.id;
                    return (
                      <div
                        key={destination.id}
                        className="map-pin"
                        style={{ left: `${destination.mapPosition.x}%`, top: `${destination.mapPosition.y}%` }}
                      >
                        <Button
                          type="button"
                          variant={active ? "default" : "outline"}
                          size="icon"
                          className="map-marker"
                          aria-label={`Show route to ${destination.name}`}
                          aria-pressed={active}
                          onClick={() => setSelectedDestinationId(destination.id)}
                        >
                          <MapPin aria-hidden="true" />
                        </Button>
                        <span className="map-pin__label">{destination.id === "saptashrungi" ? "Vani" : destination.id === "shirdi" ? "Shirdi" : "Trimbakeshwar"}</span>
                      </div>
                    );
                  })}

                  <div className="map-compass" aria-hidden="true">
                    N <span>↑</span>
                  </div>
                  <div className="map-demo-label"><span className="flow-indicator" /> Sample map</div>
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>Schematic route map · not to scale</span>
                  <span>Approximate distances from Nashik</span>
                </figcaption>
              </figure>

              <aside className="route-panel rounded-md border border-border bg-card p-5 sm:p-6" aria-labelledby="selected-destination-title">
                <div className="flex items-start justify-between gap-3">
                  <p className="eyebrow">Selected destination</p>
                  <span className={`crowd-status crowd-status--${selectedDestination.status.toLowerCase()}`}>
                    Demo · {selectedDestination.status}
                  </span>
                </div>
                <h3 id="selected-destination-title" className="mt-3 font-display text-3xl leading-tight">
                  {selectedDestination.name}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{selectedDestination.subtitle}</p>
                <div className="mt-5 flex items-center gap-2 text-sm font-medium">
                  <MapPin className="size-4 text-primary" aria-hidden="true" />
                  <span>{selectedDestination.distance} from Nashik · approximate</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{selectedDestination.routeSummary}</p>

                <div className="mt-6">
                  <p className="eyebrow mb-2">Choose transport</p>
                  <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose transport">
                    <Button
                      type="button"
                      variant={transportMode === "bus" ? "default" : "outline"}
                      aria-pressed={transportMode === "bus"}
                      onClick={() => setTransportMode("bus")}
                      className="h-11 justify-start px-3"
                    >
                      <BusFront aria-hidden="true" /> State bus
                    </Button>
                    <Button
                      type="button"
                      variant={transportMode === "car" ? "default" : "outline"}
                      aria-pressed={transportMode === "car"}
                      onClick={() => setTransportMode("car")}
                      className="h-11 justify-start px-3"
                    >
                      <CarFront aria-hidden="true" /> Car / taxi
                    </Button>
                  </div>
                </div>

                <div className="route-time mt-4 flex items-center justify-between gap-4 border-y border-border py-4" aria-live="polite">
                  <div>
                    <p className="eyebrow">Estimated journey</p>
                    <p className="mt-1 text-xs text-muted-foreground">Timing varies with traffic and event plans</p>
                  </div>
                  <p className="shrink-0 font-display text-2xl">{selectedDestination.travelTime[transportMode]}</p>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="eyebrow">Crowd-flow meter</p>
                    <span className="text-sm font-semibold">{selectedDestination.flowIndex} / 100</span>
                  </div>
                  <progress
                    className="crowd-progress mt-3"
                    max={100}
                    value={selectedDestination.flowIndex}
                    aria-label={`Illustrative crowd-flow index for ${selectedDestination.name}`}
                  />
                  <p className="mt-2 text-xs text-muted-foreground">Illustrative demo reading · not live or authoritative</p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Button asChild className="h-10 justify-between gap-3">
                    <a href={selectedDestination.directionsUrl} target="_blank" rel="noreferrer">
                      Open directions <ArrowUpRight aria-hidden="true" />
                    </a>
                  </Button>
                </div>

                <div className="mt-6 border-t border-border pt-5">
                  <p className="eyebrow">Stay nearby</p>
                  <p className="mt-2 text-sm font-semibold">{selectedDestination.stayName}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{selectedDestination.staySummary}</p>
                  <a className="inline-flex items-center gap-2 pt-3 text-sm font-semibold text-primary hover:underline" href={selectedDestination.stayUrl} target="_blank" rel="noreferrer">
                    Accommodation information <ExternalLink className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section id="sacred-places" className="scroll-mt-6 border-b border-border bg-secondary/35" aria-labelledby="places-title">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Beyond the ghats</p>
                <h2 id="places-title" className="mt-1 font-display text-4xl sm:text-5xl">Sacred places nearby</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">Choose a place to update the route and sample crowd details above.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {destinations.map((destination, index) => {
                const active = selectedDestination.id === destination.id;
                return (
                  <Button
                    key={destination.id}
                    type="button"
                    variant="ghost"
                    aria-pressed={active}
                    onClick={() => setSelectedDestinationId(destination.id)}
                    className={`destination-card h-auto min-h-44 items-start justify-start gap-4 rounded-md border px-5 py-5 text-left shadow-none whitespace-normal ${active ? "destination-card--active border-primary bg-card" : "border-border bg-background/70 hover:bg-card"}`}
                  >
                    <span className="destination-card__number">0{index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-start justify-between gap-2">
                        <span className="font-display text-2xl leading-tight text-foreground">{destination.name}</span>
                        <span className={`crowd-status crowd-status--${destination.status.toLowerCase()}`}>
                          Demo · {destination.status}
                        </span>
                      </span>
                      <span className="mt-2 block text-sm text-muted-foreground">{destination.subtitle}</span>
                      <span className="mt-5 flex items-center justify-between gap-3 text-sm font-semibold text-primary">
                        <span>{destination.distance} · estimated journey</span>
                        {active ? <RouteIcon className="size-4" aria-hidden="true" /> : <ArrowUpRight className="size-4" aria-hidden="true" />}
                      </span>
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        </section>

        <section id="travel-stay" className="scroll-mt-6 border-b border-border bg-background" aria-labelledby="travel-title">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[0.9fr_1.1fr] md:gap-16 md:py-16">
            <div>
              <p className="eyebrow">Travel &amp; stay</p>
              <h2 id="travel-title" className="mt-1 font-display text-4xl sm:text-5xl">Before you set out</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
                Distances and journey times are approximate guidance only. Confirm transport schedules, accommodation availability, and event updates before travelling.
              </p>
              <div className="mt-6 border-l-2 border-saffron pl-4">
                <p className="text-sm font-semibold">Sample crowd readings are not live.</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  CrowdSense is not connected to verified camera feeds or historical attendance data. Readings are illustrative demo data and should not guide safety decisions.
                </p>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-3">Official visitor information</p>
              <ul className="divide-y divide-border border-y border-border">
                {travelResources.map((resource) => (
                  <li key={resource.label}>
                    <a className="resource-link" href={resource.href} target="_blank" rel="noreferrer">
                      <span>
                        <span className="block text-sm font-semibold">{resource.label}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">{resource.description}</span>
                      </span>
                      <ExternalLink className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-semibold text-foreground">CrowdSense · Nashik Simhastha visitor guide</p>
          <p className="flex items-center gap-2"><MapPin className="size-3.5" aria-hidden="true" /> Nashik–Trimbakeshwar, Maharashtra</p>
        </div>
      </footer>
    </div>
  );
}