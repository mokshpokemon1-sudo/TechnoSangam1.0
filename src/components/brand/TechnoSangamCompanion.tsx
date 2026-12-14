export type CompanionMood = 'idle' | 'greeting' | 'thinking' | 'happy';
export type CompanionSize = 'launcher' | 'header' | 'welcome';

interface TechnoSangamCompanionProps {
  mood: CompanionMood;
  size: CompanionSize;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

export default function TechnoSangamCompanion({ mood, size, onPointerEnter, onPointerLeave }: TechnoSangamCompanionProps) {
  return (
    <span
      className={`cs-live-mascot cs-live-mascot-${size} cs-live-mascot-${mood}`}
      aria-hidden="true"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <svg className="cs-mascot-svg" viewBox="0 0 120 144" fill="none">
        <defs>
          <linearGradient id="mascot-crown" x1="40" y1="7" x2="80" y2="42" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF0B2" /><stop offset=".54" stopColor="#DCA64B" /><stop offset="1" stopColor="#9D642B" /></linearGradient>
          <linearGradient id="mascot-ceramic" x1="36" y1="37" x2="84" y2="99" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFDF4" /><stop offset=".58" stopColor="#F3EAD9" /><stop offset="1" stopColor="#C8BBA5" /></linearGradient>
          <linearGradient id="mascot-robe" x1="42" y1="85" x2="81" y2="137" gradientUnits="userSpaceOnUse"><stop stopColor="#FFB64F" /><stop offset=".5" stopColor="#E8752F" /><stop offset="1" stopColor="#A94F2C" /></linearGradient>
          <linearGradient id="mascot-screen" x1="42" y1="51" x2="78" y2="84" gradientUnits="userSpaceOnUse"><stop stopColor="#234858" /><stop offset="1" stopColor="#0B2734" /></linearGradient>
          <radialGradient id="mascot-aura" cx="0" cy="0" r="1" gradientTransform="translate(60 80) rotate(90) scale(65)" gradientUnits="userSpaceOnUse"><stop stopColor="#45C9D6" stopOpacity=".3" /><stop offset="1" stopColor="#F3C877" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx="60" cy="79" r="64" fill="url(#mascot-aura)" className="cs-mascot-aura" />
        <g className="cs-mascot-body">
          <ellipse cx="60" cy="138" rx="23" ry="4" fill="#1C3640" fillOpacity=".15" />
          <path d="M46 116h12v16c0 4-3 6-7 6-4 0-7-2-7-6l2-16Zm17 0h12l2 16c0 4-3 6-7 6-4 0-7-2-7-6v-16Z" fill="url(#mascot-ceramic)" stroke="#B7A88F" strokeWidth="2" />
          <path d="M39 85c0-7 6-12 13-12h16c8 0 13 5 13 12l8 42c-17 9-38 9-58 0l8-42Z" fill="url(#mascot-robe)" stroke="#9F572F" strokeWidth="2" />
          <path d="M40 96c11 11 27 18 46 18l2 8c-21 3-39-4-52-15l4-11Z" fill="#F4C66D" stroke="#C1813D" strokeWidth="1.5" />
          <path d="M49 77c1 14 12 21 23 27l-7 7c-14-6-25-16-29-30l13-4Z" fill="#D87534" stroke="#A95E31" strokeWidth="1.5" />
          <path d="M50 79c3 13 15 22 30 27" stroke="#FFE3A0" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="60" cy="97" r="2.4" fill="#FFE8A5" />
          <circle cx="60" cy="105" r="2.4" fill="#FFE8A5" />
          <circle cx="60" cy="113" r="2.4" fill="#FFE8A5" />
        </g>
        <g className="cs-mascot-arm-rest">
          <path d="M42 88 31 101" stroke="#AF9B7A" strokeWidth="7" strokeLinecap="round" />
          <path d="M42 88 31 101" stroke="url(#mascot-ceramic)" strokeWidth="5" strokeLinecap="round" />
          <path d="M24 100c-3-2-3-6 0-8l5-4 8 9-5 7c-2 2-6 1-8-1l-2-3Z" fill="url(#mascot-ceramic)" stroke="#A89577" strokeWidth="1.5" />
        </g>
        <g className="cs-mascot-arm-wave">
          <path d="M79 88 91 72" stroke="#A58F6E" strokeWidth="9" strokeLinecap="round" />
          <path d="M79 88 91 72" stroke="url(#mascot-ceramic)" strokeWidth="6" strokeLinecap="round" />
          <path d="M89 68c-3-3-2-7 1-9 2-2 5-1 6 2l2-7c1-3 5-3 6 0l1 5 3-5c2-3 6-1 5 2l-1 6 4-3c3-2 6 2 4 5l-8 13c-3 5-9 6-14 3l-7-5c-3-2-3-5-1-7Z" fill="url(#mascot-ceramic)" stroke="#9F8968" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m96 68 2 4m7-3 1 4m6-2 1 3" stroke="#B8A78B" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M83 87h8v4h-8z" fill="url(#mascot-crown)" />
        </g>
        <g className="cs-mascot-arm-thinking">
          <path d="M80 88 77 72" stroke="#A58F6E" strokeWidth="9" strokeLinecap="round" />
          <path d="M80 88 77 72" stroke="url(#mascot-ceramic)" strokeWidth="6" strokeLinecap="round" />
          <path d="M72 72c-3-2-2-6 1-7l5-2 5 8-3 5c-2 3-6 2-8-1Z" fill="url(#mascot-ceramic)" stroke="#9F8968" strokeWidth="1.5" />
        </g>
        <g className="cs-mascot-head">
          <rect x="29" y="35" width="62" height="55" rx="20" fill="url(#mascot-ceramic)" stroke="#B99D69" strokeWidth="2.5" />
          <rect x="35" y="46" width="50" height="34" rx="14" fill="url(#mascot-screen)" stroke="#45616A" strokeWidth="2" />
          <path d="M47 61c0-3 2-6 5-6s5 3 5 6v3c0 3-2 5-5 5s-5-2-5-5v-3Zm18 0c0-3 2-6 5-6s5 3 5 6v3c0 3-2 5-5 5s-5-2-5-5v-3Z" fill="#5DE1EF" className="cs-mascot-eyes" />
          <path d="M54 73c4 4 8 4 12 0" stroke="#58DCEB" strokeWidth="2.5" strokeLinecap="round" className="cs-mascot-mouth" />
          <path d="M57 49h6l-3 8-3-8Z" fill="#F4C86A" />
          <path d="M60 51v6" stroke="#FFF0B7" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="42" cy="72" rx="3" ry="1.7" fill="#FF9C8B" fillOpacity=".22" className="cs-mascot-cheek cs-mascot-cheek-left" />
          <ellipse cx="78" cy="72" rx="3" ry="1.7" fill="#FF9C8B" fillOpacity=".22" className="cs-mascot-cheek cs-mascot-cheek-right" />
          <path d="M38 41c6-7 38-8 45 0" stroke="#FFFDF4" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g className="cs-mascot-crown">
          <path d="m39 39 5-22 10 13 6-25 8 25 10-13 4 22H39Z" fill="url(#mascot-crown)" stroke="#98652D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M42 34h37v7H42z" fill="url(#mascot-crown)" stroke="#98652D" strokeWidth="2" />
          <circle cx="60" cy="35" r="3" fill="#FFF1B1" stroke="#AF7934" strokeWidth="1.5" />
          <circle cx="46" cy="35" r="1.8" fill="#FFF3C6" /><circle cx="74" cy="35" r="1.8" fill="#FFF3C6" />
        </g>
        <g className="cs-mascot-thought">
          <path d="M86 28c0-5 4-8 9-8 4 0 8 3 8 7 5 0 8 3 8 7 0 5-4 8-9 8H91c-4 0-7-3-7-7 0-3 1-5 3-6l-1-1Z" fill="#FFF9E7" stroke="#D6B76C" strokeWidth="1.5" />
          <circle cx="94" cy="34" r="1.5" fill="#C4933F" /><circle cx="100" cy="34" r="1.5" fill="#C4933F" /><circle cx="106" cy="34" r="1.5" fill="#C4933F" />
        </g>
      </svg>
    </span>
  );
}
