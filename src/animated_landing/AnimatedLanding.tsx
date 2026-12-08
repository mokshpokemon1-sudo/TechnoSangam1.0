import React from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CircleDot,
  Clock3,
  Flower2,
  MapPinned,
  Navigation,
  Radio,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
} from "lucide-react";

interface AnimatedLandingProps {
  onEnter?: (source?: 'camera' | 'file' | 'network', view?: 'graph' | 'single') => void;
}

function SaiMark() {
  return <span className="sai-mark" aria-hidden="true"><Flower2 size={22} strokeWidth={1.5} /></span>;
}

function MandirIllustration() {
  return (
    <svg className="sai-mandir-art" viewBox="0 0 760 560" role="img" aria-label="Illustrated route map connecting Nashik Kumbh with nearby pilgrimage places">
      <defs>
        <linearGradient id="region-wash" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f2f2e8" /><stop offset="1" stopColor="#dfe9dc" /></linearGradient>
        <filter id="region-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#304532" floodOpacity=".13" /></filter>
      </defs>
      <rect x="22" y="20" width="716" height="520" rx="28" fill="url(#region-wash)" />
      <path d="M55 407c99-31 118-94 213-87s119 86 217 51 131-93 241-51" fill="none" stroke="#c7d7ca" strokeWidth="54" opacity=".8" />
      <path d="M55 407c99-31 118-94 213-87s119 86 217 51 131-93 241-51" fill="none" stroke="#8eb5a5" strokeWidth="3" />
      <path d="M82 132c160 48 218 88 322 151s193 118 304 170M184 64c44 127 130 166 239 231s139 113 163 190M93 480c115-56 201-120 342-185s182-88 266-144" fill="none" stroke="#fffefa" strokeWidth="17" />
      <path d="M82 132c160 48 218 88 322 151s193 118 304 170M184 64c44 127 130 166 239 231s139 113 163 190M93 480c115-56 201-120 342-185s182-88 266-144" fill="none" stroke="#bcb59e" strokeWidth="2" strokeDasharray="4 8" />
      <path d="M420 283Q330 250 288 214Q263 153 232 113M420 283Q513 321 622 398" fill="none" stroke="#c95839" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" />
      <g fill="none" stroke="#bdcbb8" strokeWidth="1.2"><path d="M75 242q73-57 148-1t133-6"/><path d="M429 104q92-61 179-5t99-9"/><path d="M414 465q98-43 176 3t109 2"/></g>
      <g filter="url(#region-shadow)">
        <rect x="290" y="255" width="182" height="61" rx="13" fill="#fffefa" />
        <circle cx="316" cy="285" r="12" fill="#f7e8da" /><circle cx="316" cy="285" r="5" fill="#bd603f" />
        <text x="338" y="282" fill="#3b493b" fontSize="12" fontWeight="700" fontFamily="sans-serif">Nashik Kumbh</text>
        <text x="338" y="299" fill="#7f887a" fontSize="9" fontFamily="sans-serif">Regional flow · live map</text>
      </g>
      <g fill="#a85f43" stroke="#fffefa" strokeWidth="4"><circle cx="231" cy="113" r="10"/><circle cx="288" cy="214" r="10"/><circle cx="622" cy="398" r="10"/></g>
      <g fill="#6d785e" fontFamily="sans-serif" fontSize="10" fontWeight="700"><text x="166" y="94">Saptashrungi · Vani</text><text x="225" y="245">Trimbakeshwar</text><text x="643" y="415">Shirdi</text></g>
      <text x="590" y="236" fill="#7e9f8f" fontSize="10" fontWeight="700" fontFamily="sans-serif" letterSpacing="2">GODAVARI</text>
      <rect x="51" y="46" width="180" height="34" rx="17" fill="#fffefa" stroke="#e0e5da" />
      <circle cx="70" cy="63" r="4" fill="#7d986f" />
      <text x="83" y="67" fill="#5e7157" fontSize="9" fontWeight="700" fontFamily="sans-serif" letterSpacing=".8">NASHIK REGION · INDIA</text>
      <text x="54" y="511" fill="#7c8976" fontSize="9" fontFamily="sans-serif" letterSpacing="1.5">SCHEMATIC ROUTES · NOT TO SCALE</text>
    </svg>
  );
}

const templeStops = [
  { number: "01", name: "Trimbakeshwar", detail: "Jyotirlinga · 30 km", icon: Building2 },
  { number: "02", name: "Saptashrungi · Vani", detail: "Devi temple · 65 km", icon: Sun },
  { number: "03", name: "Shirdi", detail: "Sai Baba temple · 90 km", icon: Flower2 },
  { number: "04", name: "Ramkund · Panchavati", detail: "Nashik Kumbh ghats", icon: MapPinned },
];

export default function AnimatedLanding({ onEnter }: AnimatedLandingProps) {
  return (
    <div className="sai-home sanctuary-theme min-h-screen bg-background text-foreground">
      <div className="sai-utility-bar">
        <div className="sai-utility-inner">
          <span><CircleDot size={12} /> Nashik–Trimbakeshwar Simhastha</span>
          <div className="sai-utility-tools"><span>English</span><span className="sai-utility-separator">|</span><span>हिंदी</span><span className="sai-utility-separator">|</span><span>मराठी</span><span className="sai-utility-divider" /><span className="sai-font-controls">A− &nbsp; A &nbsp; A+</span></div>
        </div>
      </div>

      <header className="sai-masthead">
        <div className="sai-masthead-inner">
          <a href="#top" className="sai-brand" aria-label="CrowdSense AI Nashik Kumbh journey planner home">
            <SaiMark />
            <span className="sai-brand-copy"><strong>CrowdSense <b>AI</b></strong><small>NASHIK PILGRIM PLANNER</small></span>
          </a>
          <div className="sai-masthead-title"><strong>Nashik–Trimbakeshwar Simhastha</strong><span>Plan your visit · Find your way · Move with care</span></div>
          <button type="button" onClick={() => onEnter?.(undefined, 'graph')} className="sai-masthead-action"><MapPinned size={16} /> Open journey map <ArrowUpRight size={14} /></button>
        </div>
      </header>

      <nav className="sai-main-nav" aria-label="Main navigation">
        <div className="sai-main-nav-inner">
          <a className="active" href="#top">Home</a>
          <a href="#temple">Nearby temples</a>
          <a href="#daily">Amrut Snan dates</a>
          <a href="#services">Travel & stays</a>
          <a href="#updates">Kumbh updates</a>
          <button type="button" onClick={() => onEnter?.()}><Activity size={15} /> Operations</button>
        </div>
      </nav>

      <main id="top">
        <section className="sai-hero">
          <div className="sai-hero-copy">
            <div className="sai-hero-kicker"><span /> Plan a calmer Nashik pilgrimage</div>
            <h1>Find your path through <em>Simhastha.</em></h1>
            <p>Follow crowd conditions around Nashik Kumbh, explore sacred places nearby, and plan how to reach them with transport and stay information in one place.</p>
            <div className="sai-hero-actions">
              <button type="button" onClick={() => onEnter?.(undefined, 'graph')} className="sai-button-primary"><Navigation size={17} /> Explore the Kumbh map <ArrowRight size={16} /></button>
              <a href="#daily" className="sai-button-secondary"><CalendarDays size={16} /> View Amrut Snan dates</a>
            </div>
            <div className="sai-hero-assurance"><span><ShieldCheck size={15} /> Visitor-first guidance</span><span><Activity size={15} /> Regional crowd awareness</span></div>
          </div>

          <div className="sai-hero-visual">
            <MandirIllustration />
            <div className="sai-route-card">
              <div className="sai-route-card-top"><span className="sai-route-icon"><Navigation size={16} /></span><span><small>PLAN AROUND THE FLOW</small><strong>Nashik · Trimbakeshwar · Vani</strong></span><span className="sai-route-status">EXPLORE</span></div>
              <div className="sai-route-line"><i /><i /><i /><i /></div>
              <div className="sai-route-card-bottom"><span>Ramkund</span><span>Nearby temples</span><b>3 destinations</b></div>
            </div>
            <div className="sai-visual-seal"><Flower2 size={17} /><span>शुभ यात्रा</span></div>
          </div>
          <div className="sai-hero-footnote"><span>NASHIK · MAHARASHTRA</span><span>SIMHASTHA 2027 · CROWD & JOURNEY PLANNING</span></div>
        </section>

        <section id="updates" className="sai-notice-strip" aria-label="Visitor updates">
          <span className="sai-notice-label"><Bell size={15} /> KUMBH UPDATE</span>
          <p>The major Nashik–Trimbakeshwar Simhastha Mela period is 15 June – 30 September 2027. Check official updates before travel.</p>
          <a href="https://simhasthamahakumbh.maharashtra.gov.in/" target="_blank" rel="noreferrer">Kumbh Authority <ArrowUpRight size={14} /></a>
        </section>

        <section id="temple" className="sai-places-section">
          <div className="sai-section-heading">
            <div><span className="sai-section-kicker">AROUND THE KUMBH</span><h2>Sacred places across Nashik</h2></div>
            <p>Choose a place to see crowd flow, route options, transport guidance, and accommodation information.</p>
          </div>
          <div className="sai-place-grid">
            {templeStops.map(({ number, name, detail, icon: Icon }) => (
              <button className="sai-place-card" key={name} type="button" onClick={() => onEnter?.(undefined, 'graph')}>
                <span className="sai-place-index">{number}</span><span className="sai-place-icon"><Icon size={19} /></span><span className="sai-place-copy"><strong>{name}</strong><small>{detail}</small></span><ArrowUpRight className="sai-place-arrow" size={16} />
              </button>
            ))}
          </div>
        </section>

        <section id="daily" className="sai-programme-section">
          <div className="sai-programme-intro">
            <span className="sai-section-kicker">SIMHASTHA 2027</span>
            <h2>Amrut Snan dates</h2>
            <p>Mark the major bathing dates as you plan travel to Nashik and Trimbakeshwar.</p>
            <a href="https://simhasthamahakumbh.maharashtra.gov.in/snan-calendar" target="_blank" rel="noreferrer">See the official Snan calendar <ArrowUpRight size={14} /></a>
          </div>
          <div className="sai-schedule-card">
            <div className="sai-schedule-heading"><span><Clock3 size={17} /> Key pilgrimage dates</span><small>2027</small></div>
            <div className="sai-schedule-row"><time>15 Jun</time><span>Major Mela period begins</span><CalendarDays size={16} /></div>
            <div className="sai-schedule-row"><time>29 Jul</time><span>Nagar Pradakshina</span><MapPinned size={16} /></div>
            <div className="sai-schedule-row"><time>02 Aug</time><span>First Amrut Snan · Nashik</span><Sparkles size={16} /></div>
            <div className="sai-schedule-row"><time>31 Aug</time><span>Second Amrut Snan · Nashik</span><Sparkles size={16} /></div>
            <div className="sai-schedule-row"><time>11 Sep</time><span>Amrut Snan · Nashik</span><Sparkles size={16} /></div>
            <div className="sai-schedule-row"><time>12 Sep</time><span>Amrut Snan · Trimbakeshwar</span><Sparkles size={16} /></div>
          </div>
        </section>

        <section id="services" className="sai-services-section">
          <div className="sai-services-heading"><div><span className="sai-section-kicker">FOR A SMOOTHER VISIT</span><h2>Travel, stays & visitor support</h2></div><p>Plan public transport, check official accommodation information, and follow Kumbh Authority updates.</p></div>
          <div className="sai-service-grid">
            <button type="button" onClick={() => onEnter?.(undefined, 'graph')}><span className="sai-service-icon"><MapPinned size={18} /></span><strong>Regional crowd map</strong><small>Explore Nashik, Vani, Trimbakeshwar, and Shirdi.</small><ArrowRight size={15} /></button>
            <a href="https://msrtc.maharashtra.gov.in/" target="_blank" rel="noreferrer"><span className="sai-service-icon"><Ticket size={18} /></span><strong>MSRTC buses</strong><small>Check current intercity routes and services.</small><ArrowUpRight size={15} /></a>
            <a href="https://www.ssndtonline.org/services/" target="_blank" rel="noreferrer"><span className="sai-service-icon"><Building2 size={18} /></span><strong>Temple stays</strong><small>View Saptashrungi Trust accommodation details.</small><ArrowUpRight size={15} /></a>
          </div>
        </section>

        <section className="sai-camera-banner">
          <div className="sai-camera-copy"><span className="sai-section-kicker">FOR OPERATIONS TEAMS</span><h2>See the flow, respond with care.</h2><p>Use the CrowdSense camera detector with a live camera, network feed, or recorded video to monitor busy areas.</p></div>
          <div className="sai-camera-actions"><button type="button" onClick={() => onEnter?.('camera')}><Camera size={17} /> Start a camera view</button><button type="button" onClick={() => onEnter?.('network')}><Radio size={17} /> Connect network feed</button></div>
        </section>
      </main>

      <footer className="sai-footer">
        <a href="#top" className="sai-brand"><SaiMark /><span className="sai-brand-copy"><strong>CrowdSense <b>AI</b></strong><small>NASHIK PILGRIM PLANNER</small></span></a>
        <span className="sai-footer-note"><Check size={14} /> Crowd readings in the visitor map are demo data</span>
        <span className="sai-footer-status"><CircleDot size={12} /> SYSTEM READY</span>
      </footer>
    </div>
  );
}
