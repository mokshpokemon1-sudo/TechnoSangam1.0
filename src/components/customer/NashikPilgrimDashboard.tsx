import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LanguagePicker, useLanguage } from '../../lib/language';
import type { Map as LeafletMap } from 'leaflet';
import {
  ArrowDownRight,
  ArrowRight,
  BusFront,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  Cross,
  ExternalLink,
  Flower2,
  Hotel,
  Landmark,
  LocateFixed,
  MapPin,
  Mountain,
  Navigation,
  Pause,
  Play,
  TrainFront,
  Radio,
  Route,
  ShieldCheck,
  Sparkles,
  UsersRound,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { UserProfile } from '../../types/auth';
import CrowdSenseChatbot from '../assistant/CrowdSenseChatbot';
import TechnoSangamMark from '../brand/TechnoSangamMark';
import TechnoSangamCompanion from '../brand/TechnoSangamCompanion';
import CrowdSenseRealMap, { demoCrowdCount } from './CrowdSenseRealMap';
import KumbhParisarGuide from './KumbhParisarGuide';
import ShirdiInstitutionGuide from './ShirdiInstitutionGuide';
import { institutions, loadOperationsStore, OPERATIONS_EVENT, readDestinationCrowdSignals, saveOperationsStore, shirdiGates, shirdiReligiousNodes, type DestinationCrowdSignal, type IncidentRecord, type VisitorRegistration } from '../../lib/operations-data';
import { mapPointDirections, parisarMapLayerMeta, parisarMapPoints, shirdiMapReference, type ParisarMapCategory } from '../../lib/parisar-map-data';
import { readNashikCrowdSnapshot, RegionalCrowdSnapshot } from '../../lib/crowdSnapshot';
import {
  crowdLevel,
  isInsideNashikMap,
  regionalLandmarks,
  snapToCrowdCell,
  type CoarseLocation,
  type CrowdSummary,
} from '../../lib/crowdLocation';
import {
  crowdSummary,
  destinations,
  officialSimhasthaCalendarUrl,
  simhasthaDates,
  travelResources,
  type DestinationId,
  type TransportMode,
} from '../../lib/crowdsense-data';

const initialFlow: Record<DestinationId | 'kumbh', number> = {
  kumbh: crowdSummary.flowIndex,
  ...Object.fromEntries(destinations.map((destination) => [destination.id, destination.flow])) as Record<DestinationId, number>,
};

const peakDateLabel = (date: (typeof simhasthaDates)[number]) =>
  `${date.date} · ${date.event} · ${date.place}`;

const mapsLink = (destination: string, origin = 'Nashik Kumbh Mela, Nashik, Maharashtra') =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;

const officialFacilitiesUrl = 'https://simhasthamahakumbh.maharashtra.gov.in/facilities-near-me';

const darshanPasses = [
  { id: 'shirdi', name: 'Shirdi', passName: 'Shirdi Darshan Pass', price: 200 },
  { id: 'vani', name: 'Vani (Saptashrungi)', passName: 'Vani (Saptashrungi) Darshan Pass', price: 195 },
  { id: 'trimbakeshwar', name: 'Trimbakeshwar', passName: 'Trimbakeshwar Darshan Pass', price: 200 },
] as const;

const registrationCopy = {
  English: { group: 'Group size', arrival: 'Expected arrival time', category: 'Requested access category', vehicle: 'Vehicle type', vehicles: 'Vehicle count', assistance: 'Assistance needs (optional)', language: 'Preferred language', submit: 'Save visitor registration request', required: 'Please set a visit date and expected arrival time.' },
  Hindi: { group: 'समूह का आकार', arrival: 'आगमन का अनुमानित समय', category: 'अनुरोधित प्रवेश श्रेणी', vehicle: 'वाहन का प्रकार', vehicles: 'वाहनों की संख्या', assistance: 'सहायता की आवश्यकता (वैकल्पिक)', language: 'पसंदीदा भाषा', submit: 'यात्रा पंजीकरण अनुरोध सहेजें', required: 'कृपया यात्रा की तारीख और आगमन का समय चुनें।' },
  Marathi: { group: 'गटाचा आकार', arrival: 'आगमनाची अपेक्षित वेळ', category: 'विनंती केलेली प्रवेश श्रेणी', vehicle: 'वाहनाचा प्रकार', vehicles: 'वाहनांची संख्या', assistance: 'सहाय्याची गरज (ऐच्छिक)', language: 'पसंतीची भाषा', submit: 'प्रवासी नोंदणी विनंती जतन करा', required: 'कृपया भेटीची तारीख आणि आगमनाची वेळ निवडा.' },
} as const;

const facilityDirectionsLink = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const mumbaiDemoLocation: CoarseLocation = { latitude: 19.076, longitude: 72.8777 };

const destinationStories: Record<DestinationId | 'kumbh', { image: string; subtitle: string; verse: string; description: string }> = {
  kumbh: {
    image: '/nashik-ghats-morning.jpg',
    subtitle: 'Nashik · Godavari riverfront',
    verse: '“Where the river catches the first light, the city makes room for a shared moment of devotion.”',
    description: 'Explore the Nashik riverfront and Kumbh planning area. Event-day access, routes and services can change; follow current official guidance.',
  },
  trimbakeshwar: {
    image: '/places/trimbakeshwar-illustrative.png',
    subtitle: 'Trimbak · at the foothills of Brahmagiri',
    verse: '“Stone, mountain air and a quiet rhythm of prayer invite the journey inward.”',
    description: 'A sacred destination framed by the Brahmagiri hills, with the temple approach and Kushavarta Tirth forming the heart of the visit.',
  },
  saptashrungi: {
    image: '/places/saptashrungi-illustrative.png',
    subtitle: 'Vani · Saptashrung Gad',
    verse: '“A hilltop sanctuary rises above the green folds of Vani, reached one thoughtful step at a time.”',
    description: 'Plan for the hill approach and stairway journey to Saptashrungi Devi. Check current access, transport and assistance arrangements before setting out.',
  },
  shirdi: {
    image: '/places/shirdi-illustrative.png',
    subtitle: 'Shirdi · Sai Baba temple town',
    verse: '“In the gentle cadence of darshan, many paths meet in a shared spirit of welcome.”',
    description: 'Explore the Shirdi temple precinct and plan ahead for darshan, accommodation and arrival. Verify current services with the Sansthan.',
  },
};

const facilityCategorySymbols: Record<ParisarMapCategory, string> = {
  station: '🚆',
  'bus-stop': '🚌',
  'first-aid': '✚',
  police: '★',
  parking: 'P',
  ghat: '≈',
  'proposed-ghat': '⌁',
};

const flowLabel = (value: number) => {
  if (value >= 75) return 'Very busy';
  if (value >= 55) return 'Busy';
  if (value >= 35) return 'Moderate';
  return 'Calm';
};

interface NashikPilgrimDashboardProps {
  user: UserProfile;
  onLogout: () => void;
  onSwitchToAdmin?: () => void;
  onSwitchWorkspace?: () => void;
}

export default function NashikPilgrimDashboard({
  user,
  onLogout,
  onSwitchToAdmin,
  onSwitchWorkspace,
}: NashikPilgrimDashboardProps) {
  const [isLocationReady, setIsLocationReady] = useState(false);
  const [hasExpandedDashboard, setHasExpandedDashboard] = useState(false);
  const [isLocatingForMap, setIsLocatingForMap] = useState(false);
  const [locationOnboardingError, setLocationOnboardingError] = useState('');
  const [isUsingMumbaiFallback, setIsUsingMumbaiFallback] = useState(false);
  const [isWelcomeMascotGreeting, setIsWelcomeMascotGreeting] = useState(false);
  const [personalLocation, setPersonalLocation] = useState<CoarseLocation | null>(null);
  const locationRequestIdRef = useRef(0);
  const [activeDestinationId, setActiveDestinationId] = useState<DestinationId | null>(null);
  const [travelMode, setTravelMode] = useState<TransportMode>('bus');
  const [routeOrigin, setRouteOrigin] = useState('Nashik Road Railway Station');
  const [selectedStayId, setSelectedStayId] = useState('nearby');
  const [mapZoom, setMapZoom] = useState(9);
  const mapRef = useRef<LeafletMap | null>(null);
  const previousMapZoomRef = useRef(mapZoom);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [selectedMapPointId, setSelectedMapPointId] = useState<string | null>(null);
  const [mapLayers, setMapLayers] = useState<Record<ParisarMapCategory, boolean>>({ ghat: false, 'proposed-ghat': false, parking: true, station: false, 'bus-stop': false, 'first-aid': false, police: false });
  const [activeFacilityCategory, setActiveFacilityCategory] = useState<ParisarMapCategory | null>(null);
  const [isCrowdMonitorMinimized, setIsCrowdMonitorMinimized] = useState(true);
  const [isMapPanelMinimized, setIsMapPanelMinimized] = useState(true);
  const [isRoutePassInvitationOpen, setIsRoutePassInvitationOpen] = useState(false);
  const [hasConfirmedVisitPlan, setHasConfirmedVisitPlan] = useState(false);
  const [isVisitPlannerOpen, setIsVisitPlannerOpen] = useState(false);
  const [visitPlannerStep, setVisitPlannerStep] = useState<'date' | 'stops' | 'travelers'>('date');
  const [selectedVisitStops, setSelectedVisitStops] = useState<DestinationId[]>(['shirdi', 'saptashrungi', 'trimbakeshwar']);
  const [plannedDate, setPlannedDate] = useState(simhasthaDates[0].id);
  const [approxVisitDate, setApproxVisitDate] = useState('');
  const [travelRoute, setTravelRoute] = useState('Mumbai → Nashik → Shirdi → Vani → Trimbakeshwar');
  const [travelAlreadyBooked, setTravelAlreadyBooked] = useState(false);
  const [selectedDarshanPasses, setSelectedDarshanPasses] = useState<Record<'shirdi' | 'trimbakeshwar', boolean>>({ shirdi: false, trimbakeshwar: false });
  const [vaniVisitOption, setVaniVisitOption] = useState<'none' | 'pass' | 'free-climb'>('none');
  const [visitorGroupSize, setVisitorGroupSize] = useState(1);
  const [visitorNames, setVisitorNames] = useState<string[]>(['']);
  const [visitorArrivalTime, setVisitorArrivalTime] = useState('');
  const [visitorPassCategory, setVisitorPassCategory] = useState('General Darshan');
  const [visitorVehicleType, setVisitorVehicleType] = useState('None');
  const [visitorVehicleCount, setVisitorVehicleCount] = useState(0);
  const [visitorAssistance, setVisitorAssistance] = useState('');
  const { language: visitorLanguage, setLanguage: setVisitorLanguage, t } = useLanguage();
  const [visitorRegistrationId, setVisitorRegistrationId] = useState('');
  const [visitorRegistrationMessage, setVisitorRegistrationMessage] = useState('');
  const [visitorHelp, setVisitorHelp] = useState({ type: 'Crowd congestion', location: '', details: '' });
  const [visitorHelpMessage, setVisitorHelpMessage] = useState('');
  const [flow, setFlow] = useState(initialFlow);
  const [operationsCrowdSignals, setOperationsCrowdSignals] = useState<Partial<Record<DestinationCrowdSignal['destinationId'], DestinationCrowdSignal>>>(() => readDestinationCrowdSignals());
  const [detectorSnapshot, setDetectorSnapshot] = useState<RegionalCrowdSnapshot | null>(() => {
    const snapshot = readNashikCrowdSnapshot();
    return snapshot && Date.now() - snapshot.updatedAt < 5 * 60 * 1000 ? snapshot : null;
  });
  const [isFeedPaused, setIsFeedPaused] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');
  const [showDataNote, setShowDataNote] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [crowdSummary, setCrowdSummary] = useState<CrowdSummary | null>(null);
  const [crowdApiAvailable, setCrowdApiAvailable] = useState<boolean | null>(null);
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const [locationShareStatus, setLocationShareStatus] = useState<'off' | 'requesting' | 'waiting' | 'sharing' | 'outside' | 'denied' | 'unsupported' | 'secure-context-required' | 'error' | 'api-unavailable'>('off');
  const [ownLocation, setOwnLocation] = useState<CoarseLocation | null>(null);
  const locationWatchRef = useRef<number | null>(null);
  const locationWatchGenerationRef = useRef(0);
  const locationHeartbeatRef = useRef<number | null>(null);
  const locationSessionIdRef = useRef<string | null>(null);
  const lastCoarseLocationRef = useRef<CoarseLocation | null>(null);
  const hasFreshDetector = Boolean(detectorSnapshot && Date.now() - detectorSnapshot.updatedAt < 5 * 60 * 1000);

  const activeDestination = useMemo(
    () => destinations.find((destination) => destination.id === activeDestinationId) ?? null,
    [activeDestinationId],
  );
  const routeOriginLabel = routeOrigin.trim() || 'Your starting point';
  const routeDestinationName = activeDestination?.name ?? 'Nashik Kumbh Mela, Nashik';
  const routeDestinationLabel = activeDestination?.shortName ?? 'Nashik Kumbh Mela';
  const hotelSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hotels and stays near ${routeDestinationName}`)}`;
  const stayOptions = activeDestination
    ? [
      { id: 'official', label: activeDestination.stayName, description: activeDestination.stayInfo, href: activeDestination.stayUrl, official: true },
      { id: 'nearby', label: `Search hotels near ${activeDestination.shortName}`, description: 'Browse current local listings and confirm availability directly with each property.', href: hotelSearchUrl, official: false },
    ]
    : [{ id: 'nearby', label: 'Search hotels and stays in Nashik', description: 'Browse current listings near Nashik Kumbh and confirm availability directly with each property.', href: hotelSearchUrl, official: false }];
  const selectedStay = stayOptions.find((stay) => stay.id === selectedStayId) ?? stayOptions[0];
  const selectedPassTotal = (selectedDarshanPasses.shirdi ? 200 : 0)
    + (vaniVisitOption === 'pass' ? 195 : 0)
    + (selectedDarshanPasses.trimbakeshwar ? 200 : 0);
  const areTravelerNamesComplete = visitorNames.length === visitorGroupSize
    && visitorNames.every((name) => Boolean(name.trim()));
  const selectedPassSummary = [
    selectedDarshanPasses.shirdi ? 'Shirdi: ₹200 pass selected' : 'Shirdi: No pass selected',
    vaniVisitOption === 'pass' ? 'Vani: ₹195 pass selected' : vaniVisitOption === 'free-climb' ? 'Vani: Free entry selected (planning to climb)' : 'Vani: No pass selected',
    selectedDarshanPasses.trimbakeshwar ? 'Trimbakeshwar: ₹200 pass selected' : 'Trimbakeshwar: No pass selected',
  ];
  const operationsSignalList = destinations
    .map((destination) => operationsCrowdSignals[destination.id])
    .filter((signal): signal is DestinationCrowdSignal => Boolean(signal));
  const operationsCountMaximum = Math.max(0, ...operationsSignalList.map((signal) => signal.count));
  const latestOperationsUpdate = operationsSignalList.reduce((latest, signal) => Math.max(latest, signal.reportedAt), 0);
  const hasFreshOperationsSignal = latestOperationsUpdate > 0 && Date.now() - latestOperationsUpdate < 5 * 60 * 1000;
  const registrationLabels = registrationCopy[visitorLanguage];
  const showFacilityMarkers = mapZoom >= 11.5;
  const selectedMapFacility = parisarMapPoints.find((point) => point.id === selectedFacilityId) ?? null;
  const selectedReferencePoint = parisarMapPoints.find((point) => point.id === selectedMapPointId) ?? null;
  const selectedMapFeature = selectedReferencePoint ?? selectedMapFacility;
  const galleryStoryId = selectedMapFeature
    ? selectedMapFeature.centre === 'Trimbakeshwar' ? 'trimbakeshwar' : 'kumbh'
    : activeDestinationId ?? 'kumbh';
  const galleryStory = destinationStories[galleryStoryId];
  const galleryTitle = selectedMapFeature?.name ?? activeDestination?.shortName ?? 'Nashik Kumbh Mela';
  const galleryDescription = selectedMapFeature?.detail ?? galleryStory.description;
  const galleryCaption = selectedMapFeature ? `${selectedMapFeature.centre} · ${selectedMapFeature.category === 'first-aid' ? 'First aid' : parisarMapLayerMeta[selectedMapFeature.category].label}` : galleryStory.subtitle;
  const activeFacilityPoints = activeFacilityCategory ? parisarMapPoints.filter((point) => point.category === activeFacilityCategory) : [];
  const travelModeLabel: Record<TransportMode, string> = {
    bus: 'Bus',
    train: 'Train',
    car: 'Other',
    'own-vehicle': 'Private vehicle',
  };
  const routeTravelTime = activeDestination
    ? activeDestination.travelTime[travelMode]
    : travelMode === 'bus'
      ? 'Check event-day services'
      : travelMode === 'train'
        ? 'Check rail + local transfer'
        : 'Check live road directions';
  const routeTravelAdvice = travelMode === 'bus'
    ? activeDestination?.busInfo ?? 'Check current local bus and event shuttle advisories for Nashik.'
    : travelMode === 'train'
      ? 'Check live train schedules, then arrange a local transfer to your selected destination.'
      : 'Use live road directions. On Mela days, follow official traffic, parking, and shuttle signs.';
  const routeTravelUrl = travelMode === 'bus'
    ? 'https://msrtc.maharashtra.gov.in/'
    : travelMode === 'train'
      ? 'https://www.irctc.co.in/nget/train-search'
      : mapsLink(routeDestinationName, routeOriginLabel);
  const routeTravelAction = travelMode === 'bus'
    ? 'Check bus services'
    : travelMode === 'train'
      ? 'Search train connections'
      : travelMode === 'own-vehicle'
        ? 'Open private-vehicle route'
        : 'Open driving directions';

  useEffect(() => {
    const refreshDetectorSnapshot = () => {
      const snapshot = readNashikCrowdSnapshot();
      const freshSnapshot = snapshot && Date.now() - snapshot.updatedAt < 5 * 60 * 1000 ? snapshot : null;
      setDetectorSnapshot((current) => current?.updatedAt === freshSnapshot?.updatedAt ? current : freshSnapshot);
    };
    refreshDetectorSnapshot();
    const interval = window.setInterval(refreshDetectorSnapshot, 2500);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const refreshOperationsCrowdSignals = async () => {
      const localSignals = readDestinationCrowdSignals();
      setOperationsCrowdSignals(localSignals);
      try {
        const response = await fetch('/api/crowd/operations', { cache: 'no-store' });
        if (!response.ok) return;
        const payload = await response.json() as { signals?: Partial<Record<DestinationCrowdSignal['destinationId'], DestinationCrowdSignal>> };
        const mergedSignals = { ...localSignals };
        Object.entries(payload.signals ?? {}).forEach(([destinationId, signal]) => {
          if (signal && (!mergedSignals[destinationId as DestinationCrowdSignal['destinationId']] || mergedSignals[destinationId as DestinationCrowdSignal['destinationId']]!.reportedAt < signal.reportedAt)) {
            mergedSignals[destinationId as DestinationCrowdSignal['destinationId']] = signal;
          }
        });
        setOperationsCrowdSignals(mergedSignals);
      } catch {
        setOperationsCrowdSignals(localSignals);
      }
    };
    void refreshOperationsCrowdSignals();
    window.addEventListener(OPERATIONS_EVENT, refreshOperationsCrowdSignals);
    window.addEventListener('storage', refreshOperationsCrowdSignals);
    const interval = window.setInterval(() => { void refreshOperationsCrowdSignals(); }, 5000);
    return () => {
      window.removeEventListener(OPERATIONS_EVENT, refreshOperationsCrowdSignals);
      window.removeEventListener('storage', refreshOperationsCrowdSignals);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let isActive = true;
    const refreshCrowdSummary = async () => {
      try {
        const response = await fetch('/api/crowd/summary', { cache: 'no-store' });
        if (!response.ok) throw new Error('Crowd service is unavailable.');
        const summary = await response.json() as CrowdSummary;
        if (!isActive) return;
        setCrowdSummary(summary);
        setCrowdApiAvailable(true);
      } catch {
        if (!isActive) return;
        setCrowdApiAvailable(false);
      }
    };
    void refreshCrowdSummary();
    const interval = window.setInterval(refreshCrowdSummary, 5000);
    return () => {
      isActive = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => () => {
    locationRequestIdRef.current += 1;
    locationWatchGenerationRef.current += 1;
    if (locationWatchRef.current !== null) navigator.geolocation?.clearWatch(locationWatchRef.current);
    if (locationHeartbeatRef.current !== null) window.clearInterval(locationHeartbeatRef.current);
    const sessionId = locationSessionIdRef.current;
    if (sessionId && navigator.sendBeacon) {
      navigator.sendBeacon('/api/crowd/leave', new Blob([JSON.stringify({ sessionId })], { type: 'application/json' }));
    }
  }, []);

  const leaveCrowdSession = async () => {
    const sessionId = locationSessionIdRef.current;
    if (!sessionId) return;
    locationSessionIdRef.current = null;
    try {
      await fetch('/api/crowd/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
        keepalive: true,
      });
    } catch {
      return;
    }
  };

  const reportCrowdLocation = async (location: CoarseLocation) => {
    const sessionId = locationSessionIdRef.current;
    if (!sessionId) return;
    try {
      const response = await fetch('/api/crowd/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, ...location }),
      });
      if (!response.ok) throw new Error('Crowd service is unavailable.');
      if (locationSessionIdRef.current !== sessionId) return;
      setCrowdApiAvailable(true);
      setLocationShareStatus('sharing');
    } catch {
      if (locationSessionIdRef.current !== sessionId) return;
      setCrowdApiAvailable(false);
      setLocationShareStatus('api-unavailable');
    }
  };

  const stopLocationSharing = () => {
    locationWatchGenerationRef.current += 1;
    if (locationWatchRef.current !== null) navigator.geolocation?.clearWatch(locationWatchRef.current);
    if (locationHeartbeatRef.current !== null) window.clearInterval(locationHeartbeatRef.current);
    locationWatchRef.current = null;
    locationHeartbeatRef.current = null;
    lastCoarseLocationRef.current = null;
    setOwnLocation(null);
    setIsSharingLocation(false);
    setLocationShareStatus('off');
    void leaveCrowdSession();
  };

  const startLocationSharing = () => {
    if (!window.isSecureContext) {
      setLocationShareStatus('secure-context-required');
      return;
    }
    if (!navigator.geolocation) {
      setLocationShareStatus('unsupported');
      return;
    }

    const generation = ++locationWatchGenerationRef.current;
    setIsSharingLocation(true);
    setLocationShareStatus('requesting');
    locationSessionIdRef.current = crypto.randomUUID();
    locationWatchRef.current = navigator.geolocation.watchPosition(
      (position) => {
        if (generation !== locationWatchGenerationRef.current) return;
        const { latitude, longitude } = position.coords;
        if (!isInsideNashikMap(latitude, longitude)) {
          lastCoarseLocationRef.current = null;
          setOwnLocation(null);
          setLocationShareStatus('outside');
          void leaveCrowdSession();
          return;
        }
        if (!locationSessionIdRef.current) locationSessionIdRef.current = crypto.randomUUID();
        const coarseLocation = snapToCrowdCell(latitude, longitude);
        const hasMovedToAnotherCell = lastCoarseLocationRef.current?.latitude !== coarseLocation.latitude ||
          lastCoarseLocationRef.current?.longitude !== coarseLocation.longitude;
        lastCoarseLocationRef.current = coarseLocation;
        setOwnLocation(coarseLocation);
        if (hasMovedToAnotherCell) void reportCrowdLocation(coarseLocation);
      },
      (error) => {
        if (generation !== locationWatchGenerationRef.current) return;
        setIsSharingLocation(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationShareStatus('denied');
        } else {
          setLocationShareStatus('error');
        }
        if (locationWatchRef.current !== null) navigator.geolocation?.clearWatch(locationWatchRef.current);
        if (locationHeartbeatRef.current !== null) window.clearInterval(locationHeartbeatRef.current);
        locationWatchRef.current = null;
        locationHeartbeatRef.current = null;
        void leaveCrowdSession();
      },
      { enableHighAccuracy: false, maximumAge: 15_000, timeout: 20_000 },
    );
    setLocationShareStatus('waiting');
    locationHeartbeatRef.current = window.setInterval(() => {
      const latestLocation = lastCoarseLocationRef.current;
      if (latestLocation) void reportCrowdLocation(latestLocation);
    }, 45_000);
  };

  const toggleLocationSharing = () => {
    if (isSharingLocation) stopLocationSharing();
    else startLocationSharing();
  };

  const startAtMumbaiFallback = (reason: string) => {
    locationRequestIdRef.current += 1;
    setPersonalLocation(mumbaiDemoLocation);
    setIsUsingMumbaiFallback(true);
    setIsLocatingForMap(false);
    setLocationOnboardingError(reason);
    setIsLocationReady(true);
  };

  const locateForMap = () => {
    setLocationOnboardingError('');
    if (!window.isSecureContext) {
      startAtMumbaiFallback('GPS needs HTTPS here, so we’ve set a clearly marked Mumbai demo starting point.');
      return;
    }
    if (!navigator.geolocation) {
      startAtMumbaiFallback('This browser cannot access GPS, so we’ve set a clearly marked Mumbai demo starting point.');
      return;
    }

    const requestId = ++locationRequestIdRef.current;
    setIsLocatingForMap(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestId !== locationRequestIdRef.current) return;
        setPersonalLocation(snapToCrowdCell(coords.latitude, coords.longitude));
        setIsUsingMumbaiFallback(false);
        setIsLocatingForMap(false);
        setIsLocationReady(true);
      },
      (error) => {
        if (requestId !== locationRequestIdRef.current) return;
        startAtMumbaiFallback(error.code === error.PERMISSION_DENIED
          ? 'Location access was blocked, so we’ve set a clearly marked Mumbai demo starting point.'
          : error.code === error.POSITION_UNAVAILABLE
            ? 'Your device could not determine a location, so we’ve set a clearly marked Mumbai demo starting point.'
            : 'GPS timed out, so we’ve set a clearly marked Mumbai demo starting point.');
      },
      { enableHighAccuracy: false, maximumAge: 15_000, timeout: 20_000 },
    );
  };

  const exploreWithoutLocation = () => {
    locationRequestIdRef.current += 1;
    startAtMumbaiFallback('Using Mumbai as a demo starting point. A secure GPS fix can replace it any time.');
  };

  useEffect(() => {
    if (!detectorSnapshot || !hasFreshDetector) return;
    const localIndex = Math.round(Math.max(0, Math.min(1, detectorSnapshot.density)) * 100);
    setFlow((current) => ({ ...current, kumbh: localIndex }));
  }, [detectorSnapshot?.updatedAt, hasFreshDetector]);

  useEffect(() => {
    const updateTime = () => setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    updateTime();
    if (isFeedPaused) return;

    const interval = window.setInterval(() => {
      setFlow((current) => {
        const next: Record<DestinationId | 'kumbh', number> = { ...current };
        (Object.entries(current) as [DestinationId | 'kumbh', number][]).forEach(([id, value]) => {
          if (id === 'kumbh' && hasFreshDetector) {
            next[id] = value;
            return;
          }
          const nudge = Math.round(Math.random() * 8) - 4;
          next[id] = Math.max(18, Math.min(94, value + nudge));
        });
        return next;
      });
      updateTime();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [isFeedPaused, hasFreshDetector]);

  useEffect(() => {
    if (!isVisitPlannerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isVisitPlannerOpen]);

  useEffect(() => {
    if (previousMapZoomRef.current < 11.5 && mapZoom >= 11.5) setIsMapPanelMinimized(false);
    previousMapZoomRef.current = mapZoom;
  }, [mapZoom]);

  const selectedFlow = activeDestinationId ? flow[activeDestinationId] : flow.kumbh;
  const selectedLabel = activeDestination?.shortName ?? 'Nashik Kumbh';
  const focusedPlace = useMemo<[number, number]>(() => {
    const location = activeDestinationId ? regionalLandmarks[activeDestinationId] : regionalLandmarks.kumbh;
    return [location.latitude, location.longitude];
  }, [activeDestinationId]);
  const selectedDate = simhasthaDates.find((date) => date.id === plannedDate) ?? simhasthaDates[0];
  const peakLabel = peakDateLabel(selectedDate);
  const liveUpdatedAt = !activeDestinationId && crowdSummary
    ? crowdSummary.updatedAt
    : !activeDestinationId && hasFreshDetector && detectorSnapshot
      ? detectorSnapshot.updatedAt
      : null;
  const displayedUpdatedAt = liveUpdatedAt
    ? new Date(liveUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : lastUpdated;
  const busiestCrowdCell = crowdSummary?.cells.reduce(
    (busiest, cell) => cell.participants > (busiest?.participants ?? 0) ? cell : busiest,
    undefined as CrowdSummary['cells'][number] | undefined,
  );
  const regionalCrowdLabel = crowdSummary
    ? busiestCrowdCell ? crowdLevel(busiestCrowdCell.participants) : 'No hotspot yet'
    : flowLabel(flow.kumbh);
  const locationStatusMessage = locationShareStatus === 'requesting'
    ? 'Waiting for your location permission…'
    : locationShareStatus === 'waiting'
      ? 'Waiting for a GPS fix. Keep this page open while sharing.'
      : locationShareStatus === 'sharing'
        ? 'Sharing an approximate location in the Nashik region. Your report expires after 2 minutes.'
        : locationShareStatus === 'outside'
          ? 'You are outside the mapped Nashik region. Your location is not being counted.'
          : locationShareStatus === 'denied'
            ? 'Location permission was denied. Allow it in your browser settings to share.'
            : locationShareStatus === 'unsupported'
              ? 'This browser does not support location sharing.'
              : locationShareStatus === 'secure-context-required'
                ? 'Phone GPS requires HTTPS. Open this app through its secure website.'
              : locationShareStatus === 'error'
                ? 'Could not read GPS. Check device location settings and try again.'
                : locationShareStatus === 'api-unavailable'
                  ? 'Your position is shown only on this device because the crowd service is unavailable.'
                    : locationShareStatus === 'off' && personalLocation && isUsingMumbaiFallback
                    ? 'Mumbai is a demo starting point, not your detected location. Secure GPS can replace it; crowd sharing stays off unless you opt in.'
                    : locationShareStatus === 'off' && personalLocation
                    ? 'Your approximate location appears on this map only. Crowd sharing stays off unless you opt in.'
                    : locationShareStatus === 'off' && !hasExpandedDashboard
                      ? 'Location is off; the three temples are ready to explore. You can add yourself from the full dashboard later.'
                    : crowdApiAvailable === false
                    ? 'Crowd service is offline. Phone GPS sharing requires the Node server over HTTPS.'
                    : 'Location sharing is off. Shared positions are rounded to about 500 m and expire after 2 minutes.';

  const selectDestination = (id: DestinationId | null) => {
    setActiveDestinationId(id);
    setSelectedStayId(id ? 'official' : 'nearby');
    setSelectedMapPointId(null);
    setSelectedFacilityId(null);
    setMenuOpen(false);
  };

  const toggleFacilityCategory = (category: ParisarMapCategory) => {
    const isOpen = activeFacilityCategory === category;
    setActiveFacilityCategory(isOpen ? null : category);
    setSelectedMapPointId(null);
    setSelectedFacilityId(null);
    setMapLayers((current) => ({ ...current, [category]: !isOpen }));
    if (isOpen) return;
    const firstPoint = parisarMapPoints.find((point) => point.category === category);
    if (firstPoint) mapRef.current?.flyTo([firstPoint.latitude, firstPoint.longitude], Math.max(mapZoom, 13), { duration: 0.9 });
  };

  const selectFacilityPoint = (point: (typeof parisarMapPoints)[number]) => {
    setActiveFacilityCategory(point.category);
    setMapLayers((current) => ({ ...current, [point.category]: true }));
    setSelectedFacilityId(point.category === 'first-aid' ? point.id : null);
    setSelectedMapPointId(point.category === 'first-aid' ? null : point.id);
    mapRef.current?.flyTo([point.latitude, point.longitude], Math.max(mapZoom, 14), { duration: 1.05 });
  };

  const openPassBuilder = () => {
    setHasConfirmedVisitPlan(false);
    setIsRoutePassInvitationOpen(false);
    setVisitPlannerStep('date');
    setIsVisitPlannerOpen(true);
  };

  const updateVisitorGroupSize = (value: number) => {
    const nextSize = Math.max(1, Math.min(20, Math.floor(Number.isFinite(value) ? value : 1)));
    setVisitorGroupSize(nextSize);
    setVisitorNames((current) => Array.from({ length: nextSize }, (_, index) => current[index] ?? ''));
    setVisitorRegistrationId('');
  };

  const toggleVisitStop = (destinationId: DestinationId) => {
    setSelectedVisitStops((current) => current.includes(destinationId)
      ? current.filter((stop) => stop !== destinationId)
      : [...current, destinationId]);
  };

  const moveVisitStop = (destinationId: DestinationId, offset: -1 | 1) => {
    setSelectedVisitStops((current) => {
      const index = current.indexOf(destinationId);
      const nextIndex = index + offset;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const reordered = [...current];
      [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
      return reordered;
    });
  };

  const continueToRoutePass = () => {
    if (!approxVisitDate || selectedVisitStops.length === 0 || !areTravelerNamesComplete) return;
    const orderedNames = selectedVisitStops
      .map((destinationId) => destinations.find((destination) => destination.id === destinationId)?.shortName)
      .filter((name): name is string => Boolean(name));
    setVisitorNames((current) => current.map((name) => name.trim()));
    setTravelRoute([routeOriginLabel, ...orderedNames].join(' → '));
    setActiveDestinationId(selectedVisitStops[0]);
    setSelectedStayId('official');
    setIsVisitPlannerOpen(false);
    setHasConfirmedVisitPlan(true);
    setIsRoutePassInvitationOpen(true);
    setHasExpandedDashboard(true);
    window.setTimeout(() => document.getElementById('routepass-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 260);
  };

  const submitVisitorRegistration = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!approxVisitDate || !visitorArrivalTime) {
      setVisitorRegistrationMessage('Please set a visit date and expected arrival time.');
      return;
    }
    const institutionId = activeDestinationId === 'saptashrungi' ? 'vani' : activeDestinationId ?? 'nashik-kumbh';
    const institutionName = institutions.find((institution) => institution.id === institutionId)?.shortName ?? routeDestinationLabel;
    const registration: VisitorRegistration = {
      id: `CS-REQ-${Date.now().toString(36).toUpperCase()}`,
      institutionId,
      institutionName,
      visitDate: approxVisitDate,
      arrivalTime: visitorArrivalTime,
      groupSize: visitorGroupSize,
      visitorNames: visitorNames.map((name) => name.trim()),
      passCategory: visitorPassCategory,
      vehicleType: visitorVehicleType,
      vehicleCount: visitorVehicleCount,
      assistance: visitorAssistance.trim(),
      language: visitorLanguage,
      createdAt: Date.now(),
      status: 'submitted',
    };
    const currentStore = loadOperationsStore();
    const saved = saveOperationsStore({ ...currentStore, registrations: [...currentStore.registrations, registration] });
    if (saved) {
      setVisitorRegistrationId(registration.id);
      setVisitorRegistrationMessage('Request saved on this device only. It is not an official pass or reservation.');
    } else {
      setVisitorRegistrationMessage('Could not save this request in browser storage.');
    }
  };

  const submitVisitorHelpReport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!visitorHelp.location.trim() || !visitorHelp.details.trim()) {
      setVisitorHelpMessage('Add a location and short report.');
      return;
    }
    const now = Date.now();
    const incident: IncidentRecord = {
      id: `VIS-${now.toString(36).toUpperCase()}`,
      type: visitorHelp.type,
      location: visitorHelp.location.trim(),
      details: visitorHelp.details.trim(),
      priority: visitorHelp.type === 'Medical assistance' ? 'high' : 'medium',
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };
    const currentStore = loadOperationsStore();
    const saved = saveOperationsStore({ ...currentStore, incidents: [incident, ...currentStore.incidents] });
    setVisitorHelpMessage(saved
      ? `Report ${incident.id} saved on this device only. It did not notify staff or emergency services.`
      : 'Could not save this report in browser storage.');
    if (saved) setVisitorHelp((current) => ({ ...current, location: '', details: '' }));
  };

  if (!isLocationReady) {
    return (
      <main className="pilgrim-location-welcome">
        <div className="pilgrim-welcome-orbit pilgrim-welcome-orbit-one" aria-hidden="true" />
        <div className="pilgrim-welcome-orbit pilgrim-welcome-orbit-two" aria-hidden="true" />
        <header className="pilgrim-welcome-brand"><TechnoSangamMark className="pilgrim-welcome-logo" /></header>
        <section className="pilgrim-location-welcome-content">
          <div className="pilgrim-location-welcome-copy">
            <span className="pilgrim-welcome-step"><i /> {t('YOUR MAP STARTS HERE')}</span>
            <h1><em>{t('Find your location')}</em></h1>
            <p>{t("Allow location access to place you on the map and trace route previews to all three temples. If GPS is unavailable, we’ll start from Mumbai in demo mode.")}</p>
            <label className="pilgrim-language-choice">
            <span>{t('Language')}</span>
              <select value={visitorLanguage} onChange={(event) => setVisitorLanguage(event.currentTarget.value as keyof typeof registrationCopy)}>
                <option value="English">English</option><option value="Hindi">हिन्दी</option><option value="Marathi">मराठी</option>
              </select>
            </label>
            <div className="pilgrim-welcome-destinations" aria-label="Three sacred destinations">
              <span><MapPin size={13} /> Trimbakeshwar</span>
              <span><MapPin size={13} /> Saptashrungi · Vani</span>
              <span><MapPin size={13} /> Shirdi</span>
            </div>
            {locationOnboardingError && <p className="pilgrim-location-welcome-error" role="alert">{t(locationOnboardingError)}</p>}
            <button className="pilgrim-locate-cta" type="button" onClick={locateForMap} disabled={isLocatingForMap}>
              {isLocatingForMap ? <span className="pilgrim-locate-spinner" aria-hidden="true" /> : <LocateFixed size={18} />}
              {t(isLocatingForMap ? 'Finding your location…' : 'Use my location')}
              {!isLocatingForMap && <ArrowRight size={17} />}
            </button>
            <button className="pilgrim-explore-without-location" type="button" onClick={exploreWithoutLocation}>
              {t("Continue from Mumbai demo location")}
            </button>
            <button
              className="pilgrim-explore-without-location"
              type="button"
              onClick={() => {
                locationRequestIdRef.current += 1;
                setLocationOnboardingError('');
                setIsLocatingForMap(false);
                setIsUsingMumbaiFallback(false);
                setPersonalLocation(null);
                setMenuOpen(false);
                setHasExpandedDashboard(true);
                setIsLocationReady(true);
              }}
            >
              {t("Back to Customer Dashboard")}
            </button>
            <small className="pilgrim-location-privacy">{t(window.isSecureContext ? 'Your GPS location is rounded to about 500 m and shown on this device. It is not shared with crowd counts unless you opt in later.' : 'Phone GPS needs HTTPS. The Mumbai fallback is a demo point, not a detected location.')}</small>
          </div>
          <div className="pilgrim-location-welcome-art" aria-hidden="true">
            <span className="pilgrim-welcome-map-ring pilgrim-welcome-map-ring-one" />
            <span className="pilgrim-welcome-map-ring pilgrim-welcome-map-ring-two" />
            <span className="pilgrim-welcome-map-pin"><MapPin size={27} /></span>
            <TechnoSangamCompanion
              mood={isLocatingForMap ? 'thinking' : isWelcomeMascotGreeting ? 'greeting' : 'idle'}
              size="welcome"
              onPointerEnter={() => setIsWelcomeMascotGreeting(true)}
              onPointerLeave={() => setIsWelcomeMascotGreeting(false)}
            />
            <span className="pilgrim-welcome-art-label"><Sparkles size={13} /> {t('Your map, made personal')}</span>
          </div>
        </section>
        <footer className="pilgrim-location-welcome-foot"><span>{t('LOCATION PERMISSION IS OPTIONAL')}</span><i /> {t('Nothing is shared until you choose to share')}</footer>
      </main>
    );
  }

  return (
    <div className={`pilgrim-app${hasExpandedDashboard ? '' : ' is-map-first-view'}`}>
      <header className="pilgrim-header">
        <a className="pilgrim-brand" href="#home" aria-label="TechnoSangam home">
          <TechnoSangamMark className="pilgrim-brand-logo" />
        </a>

        {hasExpandedDashboard && <nav className="pilgrim-nav" aria-label="Main navigation">
          <a href="#map">{t("Map")}</a>
          <a href="#places">{t("Places")}</a>
          <a href="#shirdi-guide">Shirdi</a>
          <a href="#parisar-guide">{t("Kumbh")}</a>
          <a href="#journey">{t("Plan trip")}</a>
        </nav>}

        <div className="pilgrim-header-actions">
          <LanguagePicker />
          {onSwitchWorkspace && <button className="ops-back-button" type="button" onClick={onSwitchWorkspace}>{t('Switch Workspace')}</button>}
          <span className="pilgrim-event-tag"><span /> SIMHASTHA 2027</span>
          <button className="pilgrim-user-button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
            <img src={user.avatar} alt="" />
            <span>{user.name.split(' ')[0]}</span>
            <ChevronRight size={14} className={menuOpen ? 'rotate-down' : ''} />
          </button>
          {menuOpen && (
            <div className="pilgrim-user-menu">
              {onSwitchToAdmin && <button onClick={onSwitchToAdmin}>{t("Operations dashboard")}</button>}
              <button onClick={onLogout}>{t("Sign out")}</button>
            </div>
          )}
        </div>
      </header>

      <main id="home" className="pilgrim-main">
        {!hasExpandedDashboard && (
          <section className="pilgrim-discovery-banner">
            <span className="pilgrim-discovery-check"><Check size={17} /></span>
            <div><span>{t(isUsingMumbaiFallback ? 'MUMBAI DEMO STARTING POINT' : personalLocation ? 'YOU’RE ON THE MAP' : 'YOUR MAP IS READY')}</span><h1>{t(isUsingMumbaiFallback ? 'Starting from Mumbai.' : personalLocation ? 'Your journey begins here.' : 'Three sacred places, one map.')}</h1><p>{t(isUsingMumbaiFallback ? 'GPS was unavailable or needs HTTPS. Dashed lines show route previews from Mumbai; this is not your detected location.' : personalLocation ? 'We’ve placed your approximate location and revealed all three temples.' : 'Explore Trimbakeshwar, Saptashrungi · Vani, and Shirdi together.')}</p></div>
            {isUsingMumbaiFallback && <button type="button" onClick={locateForMap} disabled={isLocatingForMap}>{isLocatingForMap ? 'Finding GPS…' : 'Try GPS again'} <LocateFixed size={15} /></button>}
            <button type="button" onClick={() => setHasExpandedDashboard(true)}>{t("Explore everything")} <ArrowRight size={15} /></button>
          </section>
        )}

        {hasExpandedDashboard && <section className="pilgrim-intro">
          <div className="pilgrim-intro-copy">
            <div className="pilgrim-eyebrow"><span className="pilgrim-eyebrow-line" /> NASHIK · TRIMBAKESHWAR · MAHARASHTRA</div>
            <h1>Nashik<br /><em>Simhastha.</em></h1>
            <p>{t("Plan a thoughtful visit around the Godavari with regional crowd-flow guidance, routes, and nearby sacred places.")}</p>
            <div className="pilgrim-intro-meta">
              <span><CalendarDays size={15} /> Nashik Simhastha · 2027</span>
              <a href={officialSimhasthaCalendarUrl} target="_blank" rel="noreferrer">{t("Official calendar")} <ExternalLink size={12} /></a>
            </div>
          </div>
          <div className="pilgrim-intro-aside">
            <div className="pilgrim-aside-icon"><Sparkles size={17} /></div>
            <div className="pilgrim-aside-label">{t("YOUR DATE OF VISIT")}</div>
            <label className="pilgrim-date-select">
              <select value={plannedDate} onChange={(event) => setPlannedDate(event.target.value)} aria-label={t("Choose a major bathing date")}>
                {simhasthaDates.map((date) => <option key={date.id} value={date.id}>{peakDateLabel(date)}</option>)}
              </select>
              <ChevronRight size={15} />
            </label>
            <div className="pilgrim-aside-foot"><span className="pilgrim-calendar-dot" /> {selectedDate.event} · allow extra time</div>
          </div>
        </section>}

        {hasExpandedDashboard && <section className="pilgrim-status-strip" aria-label="Crowd summary">
          <div className="pilgrim-live-status">
            <div className="pilgrim-live-pulse"><Radio size={16} /></div>
            <div><span className="pilgrim-stat-label">{t(crowdSummary && !activeDestinationId ? 'LIVE GPS SIGNAL' : 'REGIONAL FLOW')}</span><strong>{t(crowdSummary && !activeDestinationId ? regionalCrowdLabel : flowLabel(selectedFlow))}</strong></div>
            <div className="pilgrim-live-divider" />
            <div className="pilgrim-stat-sub"><span>{crowdSummary && !activeDestinationId ? 'Opt-in app sessions' : 'Planning view'}</span><strong>{crowdSummary && !activeDestinationId ? `${crowdSummary.activeParticipants} sharing in region` : selectedLabel}</strong></div>
          </div>
          <div className="pilgrim-stat"><span className="pilgrim-stat-icon warm"><UsersRound size={16} /></span><span><small>{crowdSummary && !activeDestinationId ? 'GPS APP SESSIONS' : 'FLOW INDEX'}</small><strong>{crowdSummary && !activeDestinationId ? crowdSummary.activeParticipants : selectedFlow}<i>{crowdSummary && !activeDestinationId ? 'sharing' : '/100'}</i></strong></span></div>
          <div className="pilgrim-stat"><span className="pilgrim-stat-icon green"><Route size={16} /></span><span><small>{t("NEARBY PLACES")}</small><strong>3 <i>{t("destinations")}</i></strong></span></div>
          <div className="pilgrim-stat pilgrim-updated"><span><small>{t("LAST REFRESH")}</small><strong>{displayedUpdatedAt || '—'}</strong></span><button onClick={() => setIsFeedPaused((paused) => !paused)} aria-label={t(isFeedPaused ? 'Resume demo flow updates' : 'Pause demo flow updates')}>{isFeedPaused ? <Play size={14} /> : <Pause size={14} />}{t(isFeedPaused ? 'Resume' : 'Pause')}</button></div>
        </section>}

        <section id="map" className="pilgrim-workspace">
          <div className="pilgrim-map-card">
            <div className="pilgrim-section-heading pilgrim-map-heading">
              <div><span className="pilgrim-section-kicker">{t(hasExpandedDashboard ? 'EXPLORE THE REGION' : 'YOUR JOURNEY VIEW')}</span><h2>{t(hasExpandedDashboard ? 'One sacred journey, many paths.' : 'Your location + three temples.')}</h2></div>
              {hasExpandedDashboard ? <div className="pilgrim-map-tools">
                <span className="pilgrim-map-legend"><i /> {crowdSummary ? `${crowdSummary.activeParticipants} GPS sessions · ${demoCrowdCount} demo people` : crowdApiAvailable === false ? `GPS offline · ${demoCrowdCount} demo people` : `GPS crowd feed · ${demoCrowdCount} demo people`}</span>
                <button className={`pilgrim-location-button ${isSharingLocation ? 'is-sharing' : ''}`} onClick={toggleLocationSharing} aria-pressed={isSharingLocation}>
                  <LocateFixed size={14} /> {isSharingLocation ? 'Stop sharing' : 'Share my location'}
                </button>
              </div> : <span className="pilgrim-journey-place-chip"><MapPin size={13} />{isUsingMumbaiFallback ? 'Mumbai demo' : personalLocation ? 'You' : 'Map'} <i /> 3 temples</span>}
            </div>


            <div className="pilgrim-map" role="group" aria-label="Interactive OpenStreetMap map with crowd, parking, first-aid and destination layers">
              <CrowdSenseRealMap
                mapRef={mapRef}
                zoom={mapZoom}
                onZoomChange={setMapZoom}
                focusedPlace={focusedPlace}
                activeDestinationId={activeDestinationId}
                onSelectDestination={selectDestination}
                flow={flow}
                crowdSummary={crowdSummary}
                ownLocation={personalLocation ?? ownLocation}
                isMumbaiFallback={isUsingMumbaiFallback}
                operationsCrowdSignals={operationsCrowdSignals}
                fitAllPlaces={!hasExpandedDashboard}
                mapLayers={mapLayers}
                showFacilityMarkers={showFacilityMarkers}
                selectedFacilityId={selectedFacilityId}
                selectedMapPointId={selectedMapPointId}
                onSelectFacility={(id) => { const point = parisarMapPoints.find((item) => item.id === id); if (point) selectFacilityPoint(point); }}
                onSelectMapPoint={(id) => { const point = parisarMapPoints.find((item) => item.id === id); if (point) selectFacilityPoint(point); }}
              />
              <div className={`pilgrim-map-insight-key${isCrowdMonitorMinimized ? ' is-minimized' : ''}`} aria-live="polite">
                <div className="pilgrim-map-monitor-heading"><strong><Radio size={12} /> {t("Crowd monitor")}</strong><span className={operationsSignalList.length ? hasFreshOperationsSignal ? 'is-live' : 'is-stale' : 'is-demo'}><i />{operationsSignalList.length ? hasFreshOperationsSignal ? 'OPS MANUAL' : 'OPS STALE' : 'DEMO'}</span><button type="button" onClick={() => setIsCrowdMonitorMinimized((minimized) => !minimized)} aria-expanded={!isCrowdMonitorMinimized} aria-label={isCrowdMonitorMinimized ? 'Expand crowd monitor' : 'Minimize crowd monitor'} title={isCrowdMonitorMinimized ? 'Expand crowd monitor' : 'Minimize crowd monitor'}>{isCrowdMonitorMinimized ? <ChevronDown size={13} /> : <ChevronUp size={13} />}</button></div>
                {!isCrowdMonitorMinimized && <div className="pilgrim-map-monitor-content">
                <small className="pilgrim-map-monitor-updated">{latestOperationsUpdate ? `Operations update · ${new Date(latestOperationsUpdate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : `Refreshes with the demo flow · ${lastUpdated || 'waiting for update'}`}</small>
                <div className="pilgrim-map-crowd-key">
                  {destinations.map((destination) => {
                    const signal = operationsCrowdSignals[destination.id];
                    const load = signal?.thresholdLoadPercent ?? flow[destination.id];
                    const tone = load >= 75 ? 'high' : load >= 55 ? 'busy' : load >= 35 ? 'steady' : 'calm';
                    const barValue = signal
                      ? signal.thresholdLoadPercent ?? (operationsCountMaximum ? Math.round((signal.count / operationsCountMaximum) * 100) : 0)
                      : flow[destination.id];
                    const value = signal
                      ? signal.thresholdLoadPercent === null ? `${signal.count} · relative` : `${signal.thresholdLoadPercent}%`
                      : `Demo ${flow[destination.id]}%`;
                    return <div className="pilgrim-map-crowd-row" key={destination.id}>
                      <span className="pilgrim-map-crowd-row-label"><i className={tone} />{destination.shortName}<b>{value}</b></span>
                      <span className="pilgrim-map-crowd-track" role="img" aria-label={`${destination.shortName}: ${value}`}><i className={tone} style={{ width: `${Math.max(3, Math.min(barValue, 100))}%` }} /></span>
                    </div>;
                  })}
                </div>
                </div>}
              </div>
              <div className="pilgrim-map-zoom" role="group" aria-label="Map zoom controls">
                <button type="button" onClick={() => mapRef.current?.zoomIn()} disabled={mapZoom >= 18} aria-label="Zoom in" title="Zoom in"><ZoomIn size={15} /></button>
                <span aria-live="polite">Z {mapZoom.toFixed(1)}</span>
                <button type="button" onClick={() => mapRef.current?.zoomOut()} disabled={mapZoom <= 3} aria-label="Zoom out" title="Zoom out"><ZoomOut size={15} /></button>
              </div>
              <div className="pilgrim-map-service-panel" aria-live="polite">
                <div className="pilgrim-map-panel-heading">
                  <div><strong><MapPin size={13} /> {t("Map explorer")}</strong><small>{showFacilityMarkers ? 'Sacred destinations · nearby services' : 'Sacred destinations'}</small></div>
                  <button type="button" onClick={() => setIsMapPanelMinimized((minimized) => !minimized)} aria-expanded={!isMapPanelMinimized} aria-label={t(isMapPanelMinimized ? 'Expand map options' : 'Minimize map options')} title={t(isMapPanelMinimized ? 'Expand map options' : 'Minimize map options')}>
                    {isMapPanelMinimized ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                  </button>
                </div>
                {!isMapPanelMinimized && <>
                  <div className="pilgrim-map-sacred-heading"><strong>{t("Sacred destinations")}</strong><span>03</span></div>
                  <div className="pilgrim-map-destination-list">
                    {destinations.map((destination) => {
                      const signal = operationsCrowdSignals[destination.id];
                      const load = signal?.thresholdLoadPercent ?? flow[destination.id];
                      const placeLabel = signal
                        ? signal.thresholdLoadPercent === null ? `${signal.count} reported` : `${signal.thresholdLoadPercent}% threshold`
                        : `${flowLabel(flow[destination.id])} · demo`;
                      const PlaceIcon = destination.id === 'trimbakeshwar' ? Mountain : destination.id === 'saptashrungi' ? Flower2 : Landmark;
                      return <button type="button" key={destination.id} className={`pilgrim-map-destination${activeDestinationId === destination.id ? ' is-active' : ''}`} onClick={() => selectDestination(destination.id)}>
                        <span className={`pilgrim-map-destination-icon place-${destination.id}`}><PlaceIcon size={13} /></span>
                        <span><strong>{destination.shortName}</strong><small>{destination.deity}</small></span>
                        <i className={load >= 75 ? 'high' : load >= 55 ? 'busy' : load >= 35 ? 'steady' : 'calm'} title={signal ? `${signal.zoneName} · Operations reading` : 'Illustrative demo value'} />
                        <b>{placeLabel}</b>
                      </button>;
                    })}
                  </div>
                  {showFacilityMarkers && <div className="pilgrim-map-services-reveal">
                  <div className="pilgrim-map-facility-heading"><strong>{t("Find a service")}</strong><small>{t("Select a category, then tap a pin")}</small></div>
                  <div className="pilgrim-map-category-grid" aria-label="Map service categories">
                    {(Object.keys(parisarMapLayerMeta) as ParisarMapCategory[]).map((category) => (
                      <button type="button" key={category} aria-pressed={mapLayers[category]} className={`pilgrim-map-category category-${category}${activeFacilityCategory === category ? ' is-open' : ''}${mapLayers[category] ? ' is-visible' : ''}`} onClick={() => toggleFacilityCategory(category)}>
                        <span>{facilityCategorySymbols[category]}</span><small>{parisarMapLayerMeta[category].label}</small><b>{parisarMapLayerMeta[category].count}</b>
                      </button>
                    ))}
                  </div>
                  {activeFacilityCategory && <div className="pilgrim-map-location-list">
                    <div className="pilgrim-map-location-list-heading"><strong>{parisarMapLayerMeta[activeFacilityCategory].label}</strong><small>{activeFacilityPoints.length} references · select to focus</small></div>
                    {activeFacilityPoints.map((point) => <button type="button" key={point.id} aria-pressed={selectedMapFeature?.id === point.id} className={selectedMapFeature?.id === point.id ? 'is-selected' : ''} onClick={() => selectFacilityPoint(point)}>
                      <span className={`pilgrim-facility-list-icon category-${point.category}`}>{facilityCategorySymbols[point.category]}</span>
                      <span><strong>{point.name}</strong><small>{point.centre} · planning reference</small></span>
                      <ChevronRight size={12} />
                    </button>)}
                  </div>}
                  </div>}
                  <button type="button" className="pilgrim-map-pass-cta" onClick={openPassBuilder}><Sparkles size={12} /> {t("Build your custom RoutePass")} <ArrowRight size={12} /></button>
                  {showFacilityMarkers && (selectedReferencePoint ? <><strong className="pilgrim-map-layer-title">{selectedReferencePoint.name}</strong><small>{selectedReferencePoint.centre} · {selectedReferencePoint.detail}</small><a href={mapPointDirections(selectedReferencePoint)} target="_blank" rel="noreferrer">{t("Open map directions")} <ExternalLink size={10} /></a></>
                    : selectedMapFacility ? <><strong className="pilgrim-map-layer-title">{selectedMapFacility.name}</strong><small>{selectedMapFacility.detail}</small><a href={mapPointDirections(selectedMapFacility)} target="_blank" rel="noreferrer">{t("Open map directions")} <ExternalLink size={10} /></a></>
                      : activeDestinationId === 'shirdi' ? <><strong className="pilgrim-map-layer-title">{shirdiMapReference.label}</strong><small>{shirdiMapReference.detail}</small><small>Brief-listed points: {shirdiGates.slice(0, 3).map((gate) => gate.gate.split(' · ')[0]).join(' · ')}. The six temple-circuit nodes are listed below, not plotted as GPS pins.</small><a href={shirdiMapReference.sourceHref} target="_blank" rel="noreferrer">{t("Sansthan temple complex reference")} <ExternalLink size={10} /></a><a href="#shirdi-guide">{t("Open Shirdi map and circuit notes")} <ExternalLink size={10} /></a><details className="pilgrim-map-shirdi-nodes"><summary>{t("Show temple-circuit nodes")}</summary>{shirdiReligiousNodes.filter((node) => !node.regional).map((node) => <a key={node.id} href={facilityDirectionsLink(node.mapsName)} target="_blank" rel="noreferrer">{node.name}</a>)}</details></>
                        : <small className="pilgrim-map-reference-note">{t("Planning pins are not live occupancy or approved event-day directions. Follow current authority signs and advisories.")}</small>)}
                </>}
              </div>
              {hasExpandedDashboard && <>
                <div className="pilgrim-map-note"><LocateFixed size={13} /> {t("Zoom in to see mapped facility pins")}</div>
                <a className="pilgrim-map-directions" href={mapsLink(routeDestinationName, routeOriginLabel)} target="_blank" rel="noreferrer"><Navigation size={13} /> {t("Open map directions")} <ExternalLink size={11} /></a>
              </>}
            </div>
            <div className="pilgrim-location-status" role="status" aria-live="polite"><LocateFixed size={13} /><span>{t(locationStatusMessage)}</span></div>
            {hasExpandedDashboard && <div className="pilgrim-map-footer"><span><span className="pilgrim-legend-dot crowded" />Crowded · 15+</span><span><span className="pilgrim-legend-dot busy" />Busy · 6–14</span><span><span className="pilgrim-legend-dot moderate" />Moderate · 3–5</span><span><span className="pilgrim-legend-dot calm" />Under 3 hidden</span><span className="pilgrim-demo-legend"><UsersRound size={11} />{t("Illustrative crowd · not live GPS")}</span><a className="pilgrim-facilities-source" href={officialFacilitiesUrl} target="_blank" rel="noreferrer">{t("Official facilities map")} <ExternalLink size={10} /></a><span className="pilgrim-map-date"><CalendarDays size={13} /> {peakLabel}</span></div>}
          </div>

          <aside id="places" key={selectedMapFeature?.id ?? activeDestinationId ?? 'kumbh'} className="pilgrim-nearby-card pilgrim-place-gallery" aria-live="polite">
            <div className="pilgrim-place-gallery-visual">
              <img src={galleryStory.image} alt={`Illustrative view for ${galleryTitle}`} loading="lazy" />
              <div className="pilgrim-place-gallery-shade" />
              <div className="pilgrim-place-gallery-topline"><span><Sparkles size={12} />{t(selectedMapFeature ? 'SERVICE SPOTLIGHT' : 'SACRED PLACE SPOTLIGHT')}</span><span>{t('MAP SELECTED')}</span></div>
              <div className="pilgrim-place-gallery-caption"><small>{t(galleryCaption)}</small><h2>{galleryTitle}</h2></div>
              <span className="pilgrim-place-image-note">{t("Illustrative image · not a verified site photograph")}</span>
            </div>
            <div className="pilgrim-place-gallery-copy">
              <span className="pilgrim-place-story-kicker"><i /> {t(selectedMapFeature ? 'A nearby reference' : 'A little inspiration')}</span>
              <blockquote>{galleryStory.verse}</blockquote>
              <p>{t(galleryDescription)}</p>
              {selectedMapFeature && <div className="pilgrim-place-selected-reference"><MapPin size={13} /><span>{selectedMapFeature.centre} · {selectedMapFeature.latitude.toFixed(5)}, {selectedMapFeature.longitude.toFixed(5)}<small>{t("Planning reference only · follow current official directions")}</small></span></div>}
              <div className="pilgrim-place-gallery-actions">
                <button type="button" className="pilgrim-plan-visit-button" onClick={openPassBuilder}><Sparkles size={13} /> {t("Plan your visit")}</button>
                {activeDestination && <a href={activeDestination.infoUrl} target="_blank" rel="noreferrer">{t("Official information")} <ExternalLink size={12} /></a>}
                {selectedMapFeature && <a href={mapPointDirections(selectedMapFeature)} target="_blank" rel="noreferrer">{t("Directions")} <Navigation size={12} /></a>}
              </div>
            </div>
          </aside>
        </section>

        {hasExpandedDashboard && <>
        <KumbhParisarGuide />
        <ShirdiInstitutionGuide />

        <section id="journey" className="pilgrim-journey-section">
          <div className="pilgrim-section-heading pilgrim-journey-heading">
            <div><span className="pilgrim-section-kicker">YOUR SIGNATURE TRIP PLANNER</span><h2>Build your TechnoSangam RoutePass</h2></div>
            {activeDestination && <a href={activeDestination.infoUrl} target="_blank" rel="noreferrer" className="pilgrim-place-info-link">{t("Place information")} <ExternalLink size={12} /></a>}
          </div>

          <div className="pilgrim-travel-grid">
            <article className="pilgrim-travel-card">
              <div className="pilgrim-card-topline"><span className="pilgrim-card-icon"><Route size={17} /></span><span className="pilgrim-card-overline">{t("ROUTE & TRANSPORT")}</span><span className="pilgrim-distance-chip">{activeDestination?.distance ?? 'Nashik'}</span></div>
              <div className="pilgrim-trip-fields">
                <label className="pilgrim-trip-field"><span>{t("Starting point")}</span><input value={routeOrigin} onChange={(event) => setRouteOrigin(event.currentTarget.value)} placeholder="City, station or landmark" /></label>
                <label className="pilgrim-trip-field"><span>{t("Destination")}</span><select value={activeDestinationId ?? 'kumbh'} onChange={(event) => selectDestination(event.currentTarget.value === 'kumbh' ? null : event.currentTarget.value as DestinationId)}>
                  <option value="kumbh">Nashik Kumbh Mela</option>
                  {destinations.map((destination) => <option key={destination.id} value={destination.id}>{destination.shortName}</option>)}
                </select></label>
                <label className="pilgrim-trip-field"><span>{t("Visit date")}</span><select value={plannedDate} onChange={(event) => setPlannedDate(event.currentTarget.value)}>
                  {simhasthaDates.map((date) => <option key={date.id} value={date.id}>{date.date} · {date.event}</option>)}
                </select></label>
              </div>
              <h3>{routeOriginLabel} → {routeDestinationLabel}</h3>
              <p className="pilgrim-travel-muted">{activeDestination ? `${activeDestination.deity} · ${activeDestination.driveTime} by road, traffic dependent.` : 'Nashik Kumbh Mela · follow current event-day traffic guidance.'}</p>
              <div className="pilgrim-mode-switch pilgrim-mode-switch-many" role="group" aria-label="Choose travel mode">
                <button className={travelMode === 'bus' ? 'selected' : ''} onClick={() => setTravelMode('bus')}><BusFront size={14} /> {t("State bus")}</button>
                <button className={travelMode === 'train' ? 'selected' : ''} onClick={() => setTravelMode('train')}><TrainFront size={14} /> {t("Train + local")}</button>
                <button className={travelMode === 'own-vehicle' ? 'selected' : ''} onClick={() => setTravelMode('own-vehicle')}><CarFront size={14} /> {t("Private vehicle")}</button>
                <button className={travelMode === 'car' ? 'selected' : ''} onClick={() => setTravelMode('car')}><ArrowDownRight size={14} /> {t("Other")}</button>
              </div>
              <div className="pilgrim-route-advice">
                {travelMode === 'bus' ? <BusFront size={17} /> : travelMode === 'train' ? <TrainFront size={17} /> : <CarFront size={17} />}
                <span>{routeTravelAdvice}</span>
              </div>
              <div className="pilgrim-estimated-journey"><span>{t("Journey estimate")}</span><strong>{routeTravelTime}</strong><small>{travelModeLabel[travelMode]} · times and service may change</small></div>
              <a className="pilgrim-action-link" href={routeTravelUrl} target="_blank" rel="noreferrer">{t(routeTravelAction)} <ArrowRight size={14} /></a>
            </article>

            <article className="pilgrim-travel-card pilgrim-stay-card">
              <div className="pilgrim-card-topline"><span className="pilgrim-card-icon green"><Hotel size={17} /></span><span className="pilgrim-card-overline">{t("ACCOMMODATION")}</span><span className="pilgrim-stay-check"><Check size={12} /> {selectedStay.official ? 'TRUST / OFFICIAL' : 'LIVE MAP SEARCH'}</span></div>
              <label className="pilgrim-trip-field"><span>Stay option near {routeDestinationLabel}</span><select value={selectedStay.id} onChange={(event) => setSelectedStayId(event.currentTarget.value)}>
                {stayOptions.map((stay) => <option key={stay.id} value={stay.id}>{stay.label}</option>)}
              </select></label>
              <h3>{selectedStay.label}</h3>
              <p className="pilgrim-travel-muted">{selectedStay.description}</p>
              <div className="pilgrim-stay-note"><CircleHelp size={15} /><span>{t("Room availability and event access may change. Confirm directly before booking; this planner does not reserve a room.")}</span></div>
              <a className="pilgrim-action-link" href={selectedStay.href} target="_blank" rel="noreferrer">{t(selectedStay.official ? 'View official stay information' : 'Browse hotel and stay listings')} <ArrowRight size={14} /></a>
            </article>

            <article className="pilgrim-travel-card pilgrim-flow-card">
              <div className="pilgrim-card-topline"><span className="pilgrim-card-icon warm"><Radio size={17} /></span><span className="pilgrim-card-overline">{t("VISITOR FLOW")}</span><button className="pilgrim-info-button" onClick={() => setShowDataNote(true)} aria-label={t("About crowd data")}><CircleHelp size={15} /></button></div>
              <div className="pilgrim-flow-reading"><strong>{selectedFlow}</strong><span>/100</span><em>{t(flowLabel(selectedFlow))}</em></div>
              <div className="pilgrim-flow-meter"><span style={{ width: `${selectedFlow}%` }} /></div>
              <p className="pilgrim-travel-muted">Flow index at {selectedLabel}. Use this as a planning signal, not a queue-time promise.</p>
              <div className="pilgrim-flow-foot"><span><span className="pilgrim-small-live-dot" />{t("Demo flow")}</span><span>{t("Updated")} {lastUpdated || '—'}</span></div>
            </article>
          </div>

          {hasConfirmedVisitPlan && <>
          <article id="routepass-builder" className={`pilgrim-booking-card pilgrim-routepass-card${isRoutePassInvitationOpen ? ' is-invited' : ''}`}>
            {isRoutePassInvitationOpen && <div className="pilgrim-routepass-invitation" aria-live="polite">
              <div className="pilgrim-routepass-invitation-copy">
                <span className="pilgrim-routepass-invitation-kicker"><i /> A PERSONAL INVITATION</span>
                <h3>Dear pilgrim, a visit to {routeDestinationLabel} awaits.</h3>
                <p>{t("Choose your darshan passes, visit date and travel details below. Your selections come together in one thoughtful itinerary.")}</p>
                <div className="pilgrim-routepass-invitation-notes"><span><Landmark size={13} /> Three sacred destinations</span><span><Route size={13} /> Your route, your way</span><span><CalendarDays size={13} /> A date that suits you</span></div>
              </div>
              <span className="pilgrim-routepass-invitation-seal" aria-hidden="true"><Flower2 size={31} /><Sparkles size={14} /></span>
            </div>}
            <div className="pilgrim-booking-title"><span className="pilgrim-card-icon"><Sparkles size={16} /></span><div><span className="pilgrim-card-overline">CUSTOMIZABLE · ONE ITINERARY</span><h3>Choose the places and passes that fit your journey</h3><p className="pilgrim-routepass-lead">{t("Mix darshan choices, travel, date, stay and visitor details into one personal trip plan.")}</p></div></div>
            <div className="pilgrim-pass-choice-grid">
              {darshanPasses.filter((pass) => pass.id !== 'vani').map((pass) => (
                <label className={`pilgrim-paid-pass-choice ${selectedDarshanPasses[pass.id] ? 'is-selected' : ''}`} key={pass.id}>
                  <input type="checkbox" checked={selectedDarshanPasses[pass.id]} onChange={(event) => setSelectedDarshanPasses((current) => ({ ...current, [pass.id]: event.currentTarget.checked }))} />
                  <span><strong>{pass.passName}</strong><small>₹{pass.price} · select for itinerary</small></span>
                  <span className="pilgrim-pass-checkbox"><Check size={12} /></span>
                </label>
              ))}
              <fieldset className="pilgrim-vani-choice">
                <legend>Vani (Saptashrungi)</legend>
                <label><input type="radio" name="vani-visit" checked={vaniVisitOption === 'none'} onChange={() => setVaniVisitOption('none')} /><span>No pass</span></label>
                <label><input type="radio" name="vani-visit" checked={vaniVisitOption === 'pass'} onChange={() => setVaniVisitOption('pass')} /><span>Darshan pass · ₹195</span></label>
                <label><input type="radio" name="vani-visit" checked={vaniVisitOption === 'free-climb'} onChange={() => setVaniVisitOption('free-climb')} /><span>Free entry · planning to climb</span></label>
              </fieldset>
            </div>
            <p className="pilgrim-booking-disclaimer"><CircleHelp size={14} /> {t("Demo itinerary only. Pass selections do not take payment or issue an official darshan ticket.")}</p>

            <div className="pilgrim-booking-travel-heading"><span className="pilgrim-card-overline">2 · TRAVEL DETAILS</span></div>
            <div className="pilgrim-booking-fields">
              <label className="pilgrim-trip-field"><span>Where are you travelling from?</span><input value={routeOrigin} onChange={(event) => setRouteOrigin(event.currentTarget.value)} placeholder="City, station or landmark" /></label>
              <label className="pilgrim-trip-field"><span>{t("Approximate date of visit")}</span><input type="date" value={approxVisitDate} onChange={(event) => { setApproxVisitDate(event.currentTarget.value); setVisitorRegistrationId(''); }} /></label>
              <label className="pilgrim-trip-field pilgrim-route-field"><span>Travel route</span><input value={travelRoute} onChange={(event) => setTravelRoute(event.currentTarget.value)} placeholder="Mumbai → Nashik → Shirdi → Vani" /></label>
              <label className="pilgrim-trip-field"><span>{t("Mode of transport")}</span><select value={travelMode} onChange={(event) => setTravelMode(event.currentTarget.value as TransportMode)}>
                <option value="bus">{t("Bus")}</option><option value="train">Train</option><option value="own-vehicle">Private Vehicle</option><option value="car">{t("Other")}</option>
              </select></label>
              <fieldset className="pilgrim-travel-booked"><legend>{t("Have you already booked your travel?")}</legend>
                <label><input type="radio" name="travel-booked" checked={travelAlreadyBooked} onChange={() => setTravelAlreadyBooked(true)} /><span>{t("Yes")}</span></label>
                <label><input type="radio" name="travel-booked" checked={!travelAlreadyBooked} onChange={() => setTravelAlreadyBooked(false)} /><span>{t("No")}</span></label>
              </fieldset>
            </div>

            <div className="pilgrim-booking-travel-heading"><span className="pilgrim-card-overline">3 · VISITOR REGISTRATION & ROUTEPASS REQUEST</span></div>
            <form className="pilgrim-booking-fields" onSubmit={submitVisitorRegistration}>
              <div className="pilgrim-trip-field pilgrim-traveler-summary"><span>{registrationLabels.group} · {visitorGroupSize}</span><strong>{visitorNames.map((name) => name.trim()).filter(Boolean).join(' · ')}</strong><button type="button" onClick={() => { setVisitPlannerStep('travelers'); setIsVisitPlannerOpen(true); }}><UsersRound size={12} /> {t("Edit traveler names")}</button></div>
              <label className="pilgrim-trip-field"><span>{registrationLabels.arrival}</span><input type="time" value={visitorArrivalTime} onChange={(event) => { setVisitorArrivalTime(event.currentTarget.value); setVisitorRegistrationId(''); }} /></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.category}</span><select value={visitorPassCategory} onChange={(event) => { setVisitorPassCategory(event.currentTarget.value); setVisitorRegistrationId(''); }}>
                <option value={"General Darshan"}>{t("General Darshan")}</option><option value={"Paid Darshan request"}>{t("Paid Darshan request")}</option><option value={"Senior citizen assistance request"}>{t("Senior citizen assistance request")}</option><option value={"Divyang / accessibility request"}>{t("Divyang / accessibility request")}</option><option value={"Special access request"}>{t("Special access request")}</option><option value={"Authorized VIP request"}>{t("Authorized VIP request")}</option>
              </select></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.vehicle}</span><select value={visitorVehicleType} onChange={(event) => setVisitorVehicleType(event.currentTarget.value)}><option value={"None"}>{t("None")}</option><option value={"Private car"}>{t("Private car")}</option><option value={"Taxi / auto"}>{t("Taxi / auto")}</option><option value={"Bus"}>{t("Bus")}</option><option value={"Two-wheeler"}>{t("Two-wheeler")}</option><option value={"Train transfer"}>{t("Train transfer")}</option><option value={"Other"}>{t("Other")}</option></select></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.vehicles}</span><input type="number" min="0" max="20" value={visitorVehicleCount} onChange={(event) => setVisitorVehicleCount(Number(event.currentTarget.value))} /></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.language}</span><select value={visitorLanguage} onChange={(event) => setVisitorLanguage(event.currentTarget.value as 'English' | 'Hindi' | 'Marathi')}><option value="English">English</option><option value="Hindi">हिन्दी</option><option value="Marathi">मराठी</option></select></label>
              <label className="pilgrim-trip-field pilgrim-route-field"><span>{registrationLabels.assistance}</span><input value={visitorAssistance} onChange={(event) => setVisitorAssistance(event.currentTarget.value)} placeholder="Wheelchair, mobility support, group help…" /></label>
              <button className="pilgrim-booking-submit" type="submit">{registrationLabels.submit} <ArrowRight size={14} /></button>
            </form>
            {visitorRegistrationMessage && <p className="pilgrim-booking-disclaimer" role="status"><CircleHelp size={14} />{t(visitorRegistrationMessage)}</p>}
            {visitorRegistrationId && <p className="pilgrim-registration-reference"><Check size={14} />Request reference: <strong>{visitorRegistrationId}</strong> · saved on this device; no official pass or QR issued.</p>}
            <p className="pilgrim-booking-disclaimer"><ShieldCheck size={14} />{t("Access categories are registration requests only. Eligibility, approved routes, accessible access, pass validity, payment, and gate capacity are not verified here.")}</p>
          </article>

          <article className="pilgrim-pass-preview" aria-live="polite">
            <div className="pilgrim-pass-heading"><span className="pilgrim-pass-icon"><Check size={17} /></span><div><span className="pilgrim-card-overline">4 · FINAL SUMMARY</span><h3>{t("Your travel itinerary")}</h3></div><span className="pilgrim-pass-notice">{t("Demo · no ticket issued")}</span></div>
            <div className="pilgrim-booking-summary-grid">
              <div className="pilgrim-booking-summary-block"><small>DARSHAN PASS SELECTIONS</small>{selectedPassSummary.map((line) => <span key={line}>{line}</span>)}<strong>Selected pass total: ₹{selectedPassTotal}</strong></div>
              <div className="pilgrim-booking-summary-block"><small>TRAVEL & REGISTRATION</small><span>Request: {visitorRegistrationId || 'Not submitted'}</span><span>Group: {visitorGroupSize} · {visitorPassCategory}</span><span>Visitors: {visitorNames.map((name) => name.trim()).filter(Boolean).join(', ')}</span><span>Travel booking: {travelAlreadyBooked ? 'Already booked' : 'Not booked yet'}</span><span>From: {routeOriginLabel}</span><span>Mode: {travelModeLabel[travelMode]}</span><span>Route: {travelRoute.trim() || 'Not provided'}</span><span>Arrival: {visitorArrivalTime || 'Not selected'} · {visitorVehicleType} × {visitorVehicleCount}</span><span>Approximate visit date: {approxVisitDate ? new Date(`${approxVisitDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not selected'}</span></div>
              <div className="pilgrim-booking-summary-block"><small>STAY & EVENT PLAN</small><span>Map destination: {routeDestinationLabel}</span><span>Stay option: {selectedStay.label}</span><span>Event reference: {selectedDate.date} · {selectedDate.event}</span></div>
            </div>
            <div className="pilgrim-pass-actions"><a className="pilgrim-action-link" href={mapsLink(routeDestinationName, routeOriginLabel)} target="_blank" rel="noreferrer">Open route directions <Navigation size={14} /></a><a className="pilgrim-action-link" href={selectedStay.href} target="_blank" rel="noreferrer">Open stay option <ExternalLink size={12} /></a></div>
          </article>
          </>}
        </section>

        <section className="pilgrim-resources-section" aria-labelledby="pilgrim-resources-title">
          <div className="pilgrim-section-heading pilgrim-resources-heading">
            <div><span className="pilgrim-section-kicker">TRAVEL & STAY</span><h2 id="pilgrim-resources-title">Useful information, before you go.</h2></div>
            <p>{t("Confirm schedules, accommodation availability, and event advisories with the official source before travelling.")}</p>
          </div>
          <div className="pilgrim-resources-grid">
            {travelResources.map((resource) => (
              <a key={resource.label} className="pilgrim-resource-link" href={resource.href} target="_blank" rel="noreferrer">
                <span><strong>{resource.label}</strong><small>{resource.description}</small></span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section className="pilgrim-help-section" aria-labelledby="pilgrim-help-title">
          <div className="pilgrim-section-heading">
            <div><span className="pilgrim-section-kicker">MEDICAL & INCIDENT SUPPORT</span><h2 id="pilgrim-help-title">Report a concern</h2></div>
            <span className="pilgrim-pass-notice">Local demo report only</span>
          </div>
          <form className="pilgrim-help-form" onSubmit={submitVisitorHelpReport}>
            <label className="pilgrim-trip-field"><span>{t("Report type")}</span><select value={visitorHelp.type} onChange={(event) => setVisitorHelp({ ...visitorHelp, type: event.currentTarget.value })}><option value={"Crowd congestion"}>{t("Crowd congestion")}</option><option value={"Medical assistance"}>{t("Medical assistance")}</option><option value={"Lost person"}>{t("Lost person")}</option><option value={"Blocked route"}>{t("Blocked route")}</option><option value={"Parking / transport issue"}>{t("Parking / transport issue")}</option><option value={"Other"}>{t("Other")}</option></select></label>
            <label className="pilgrim-trip-field"><span>{t("Location")}</span><input value={visitorHelp.location} onChange={(event) => setVisitorHelp({ ...visitorHelp, location: event.currentTarget.value })} placeholder={t("Zone, gate or landmark")} maxLength={100} required /></label>
            <label className="pilgrim-trip-field pilgrim-help-details"><span>{t("Brief report (do not include names or private medical details)")}</span><input value={visitorHelp.details} onChange={(event) => setVisitorHelp({ ...visitorHelp, details: event.currentTarget.value })} placeholder={t("What should onsite staff know?")} maxLength={180} required /></label>
            <button className="pilgrim-booking-submit" type="submit">{t("Save local report")} <ArrowRight size={14} /></button>
          </form>
          {visitorHelpMessage && <p className="pilgrim-booking-disclaimer" role="status"><CircleHelp size={14} />{t(visitorHelpMessage)}</p>}
          <p className="pilgrim-help-warning"><Cross size={14} />{t("For an immediate emergency, contact onsite staff or emergency services directly. This form does not dispatch help or notify the operations team.")}</p>
        </section>

        <section className="pilgrim-planning-note">
          <div className="pilgrim-planning-icon"><CalendarDays size={17} /></div>
          <div><strong>Peak-day planning</strong><span>{peakLabel}. Crowd movement and access routes may change; check official updates again before you travel.</span></div>
          <a href="https://simhasthamahakumbh.maharashtra.gov.in/live-updates" target="_blank" rel="noreferrer">View live updates <ArrowRight size={14} /></a>
        </section>

        <footer className="pilgrim-footer">
          <span>© TechnoSangam · Nashik pilgrimage planner</span>
          <span className="pilgrim-footer-note"><span className="pilgrim-small-live-dot" /> {t("GPS counts include opt-in app sessions only; positions are approximate and expire after 2 minutes.")}</span>
          <div><a href="https://simhasthamahakumbh.maharashtra.gov.in/" target="_blank" rel="noreferrer">Kumbh Authority</a><a href="https://nashik.gov.in/en/tourist-place/shree-saptashrungi-gad-vani/" target="_blank" rel="noreferrer">Nashik Tourism</a></div>
        </footer>
        </>}
      </main>

      {isVisitPlannerOpen && (
        <div className="pilgrim-visit-planner-backdrop" role="presentation" onClick={() => setIsVisitPlannerOpen(false)}>
          <section className="pilgrim-visit-planner-window" role="dialog" aria-modal="true" aria-labelledby="visit-planner-title" onClick={(event) => event.stopPropagation()}>
            <div className="pilgrim-visit-planner-orbit pilgrim-visit-planner-orbit-one" aria-hidden="true" />
            <div className="pilgrim-visit-planner-orbit pilgrim-visit-planner-orbit-two" aria-hidden="true" />
            <button className="pilgrim-visit-planner-close" type="button" onClick={() => setIsVisitPlannerOpen(false)} aria-label="Close visit planner"><X size={18} /></button>
            <div className="pilgrim-visit-planner-brand"><TechnoSangamMark className="pilgrim-visit-planner-logo" /></div>
            <div className="pilgrim-visit-planner-progress" aria-label={`Step ${visitPlannerStep === 'date' ? 1 : visitPlannerStep === 'stops' ? 2 : 3} of 3`}>
              <span className={visitPlannerStep === 'date' ? 'is-active' : 'is-complete'}><i>01</i> {t("Visit date")}</span><b /><span className={visitPlannerStep === 'stops' ? 'is-active' : visitPlannerStep === 'travelers' ? 'is-complete' : ''}><i>02</i> {t("Places")}</span><b /><span className={visitPlannerStep === 'travelers' ? 'is-active' : ''}><i>03</i> Your group</span>
            </div>

            {visitPlannerStep === 'date' ? (
              <div className="pilgrim-visit-planner-step" key="date-step">
                <span className="pilgrim-visit-planner-eyebrow"><i /> {t("YOUR MAP IS READY")}</span>
                <h2 id="visit-planner-title">When are you planning to visit?</h2>
                <p>{t("Choose an approximate date first. You can fine-tune your travel and pass details later.")}</p>
                <div className="pilgrim-visit-location-note"><MapPin size={15} /><span>{isUsingMumbaiFallback ? 'Mumbai demo starting point is on your map.' : 'Your approximate location is on the map.'}</span><Check size={14} /></div>
                <label className="pilgrim-visit-date-field"><span><CalendarDays size={15} /> {t("Approximate date of visit")}</span><input autoFocus type="date" value={approxVisitDate} onChange={(event) => { setApproxVisitDate(event.currentTarget.value); setVisitorRegistrationId(''); }} /></label>
                <div className="pilgrim-visit-planner-actions"><button className="pilgrim-visit-secondary" type="button" onClick={() => setIsVisitPlannerOpen(false)}>Maybe later</button><button className="pilgrim-visit-primary" type="button" disabled={!approxVisitDate} onClick={() => setVisitPlannerStep('stops')}>Choose my places <ArrowRight size={16} /></button></div>
              </div>
            ) : visitPlannerStep === 'stops' ? (
              <div className="pilgrim-visit-planner-step" key="stops-step">
                <span className="pilgrim-visit-planner-eyebrow"><i /> YOUR ITINERARY · {new Date(`${approxVisitDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <h2 id="visit-planner-title">Choose your sacred stops.</h2>
                <p>{t("Keep the places you want, then use the arrows to set the order of your visit.")}</p>
                <div className="pilgrim-visit-stop-list" aria-label="Selected places in visit order">
                  {selectedVisitStops.map((destinationId, index) => {
                    const destination = destinations.find((place) => place.id === destinationId);
                    if (!destination) return null;
                    const StopIcon = destinationId === 'saptashrungi' ? Flower2 : Landmark;
                    return <article className="pilgrim-visit-stop" key={destinationId}>
                      <span className="pilgrim-visit-stop-number">{String(index + 1).padStart(2, '0')}</span><span className="pilgrim-visit-stop-icon"><StopIcon size={17} /></span>
                      <span className="pilgrim-visit-stop-copy"><strong>{destination.shortName}</strong><small>{destination.deity} · {destination.distance}</small></span>
                      <span className="pilgrim-visit-stop-controls">
                        <button type="button" onClick={() => moveVisitStop(destinationId, -1)} disabled={index === 0} aria-label={`Move ${destination.shortName} earlier`}><ChevronUp size={16} /></button>
                        <button type="button" onClick={() => toggleVisitStop(destinationId)} aria-label={`Remove ${destination.shortName}`}><X size={14} /></button>
                        <button type="button" onClick={() => moveVisitStop(destinationId, 1)} disabled={index === selectedVisitStops.length - 1} aria-label={`Move ${destination.shortName} later`}><ChevronDown size={16} /></button>
                      </span>
                    </article>;
                  })}
                </div>
                {destinations.some((destination) => !selectedVisitStops.includes(destination.id)) && <div className="pilgrim-visit-add-places"><span>Add a place</span><div>{destinations.filter((destination) => !selectedVisitStops.includes(destination.id)).map((destination) => <button type="button" key={destination.id} onClick={() => toggleVisitStop(destination.id)}><span>+</span>{destination.shortName}</button>)}</div></div>}
                {selectedVisitStops.length === 0 && <p className="pilgrim-visit-empty-note">Choose at least one place to build your route.</p>}
                <div className="pilgrim-visit-planner-actions"><button className="pilgrim-visit-secondary" type="button" onClick={() => setVisitPlannerStep('date')}><ChevronUp size={15} /> Change date</button><button className="pilgrim-visit-primary" type="button" disabled={selectedVisitStops.length === 0} onClick={() => setVisitPlannerStep('travelers')}>Add your group <ArrowRight size={16} /></button></div>
              </div>
            ) : (
              <div className="pilgrim-visit-planner-step pilgrim-visit-travelers-step" key="travelers-step">
                <span className="pilgrim-visit-planner-eyebrow"><i /> YOUR PARTY · {selectedVisitStops.length} {selectedVisitStops.length === 1 ? 'PLACE' : 'PLACES'}</span>
                <h2 id="visit-planner-title">Who’s joining your journey?</h2>
                <p>{t("Tell us how many people are visiting, then add each traveler’s name for your draft pass.")}</p>
                <label className="pilgrim-visit-people-count"><span><UsersRound size={15} /> Number of people visiting</span><input type="number" min="1" max="20" value={visitorGroupSize} onChange={(event) => updateVisitorGroupSize(Number(event.currentTarget.value))} /></label>
                <div className="pilgrim-visit-traveler-list" aria-label="Traveler names">
                  {visitorNames.map((name, index) => <label className="pilgrim-visit-traveler-field" key={index}>
                    <span><i>{String(index + 1).padStart(2, '0')}</i> Traveler {index + 1} name</span>
                    <input autoFocus={index === 0} type="text" maxLength={80} value={name} onChange={(event) => { const value = event.currentTarget.value; setVisitorNames((current) => current.map((currentName, currentIndex) => currentIndex === index ? value : currentName)); setVisitorRegistrationId(''); }} placeholder={`Enter traveler ${index + 1} full name`} />
                  </label>)}
                </div>
                <small className="pilgrim-visit-traveler-note"><ShieldCheck size={13} /> {t("Names stay in this browser’s draft until you submit a local registration request.")}</small>
                <div className="pilgrim-visit-planner-actions"><button className="pilgrim-visit-secondary" type="button" onClick={() => setVisitPlannerStep('stops')}><ChevronUp size={15} /> Change places</button><button className="pilgrim-visit-primary" type="button" disabled={!areTravelerNamesComplete} onClick={continueToRoutePass}>Continue to my pass <ArrowRight size={16} /></button></div>
              </div>
            )}
            <small className="pilgrim-visit-planner-foot"><ShieldCheck size={13} /> Your date and route are a planning draft, not an official reservation.</small>
          </section>
        </div>
      )}

      {showDataNote && (
        <div className="pilgrim-modal-backdrop" role="presentation" onClick={() => setShowDataNote(false)}>
          <div className="pilgrim-data-modal" role="dialog" aria-modal="true" aria-labelledby="crowd-data-title" onClick={(event) => event.stopPropagation()}>
            <button className="pilgrim-modal-close" onClick={() => setShowDataNote(false)} aria-label="Close"><X size={17} /></button>
            <span className="pilgrim-modal-icon"><Radio size={18} /></span>
            <span className="pilgrim-section-kicker">ABOUT THIS SIGNAL</span>
            <h2 id="crowd-data-title">Crowd flow data</h2>
            <p>{crowdSummary ? `${crowdSummary.activeParticipants} opted-in app sessions are currently sharing in the mapped Nashik region. GPS reports are rounded to roughly 500 m, cells appear after at least three app sessions, and reports expire after two minutes.` : hasFreshDetector && detectorSnapshot ? `Nashik Kumbh has a recent local COCO-SSD reading from ${detectorSnapshot.nodeName}: ${detectorSnapshot.peopleCount} people detected against a demo zone capacity of ${detectorSnapshot.capacity}.` : 'Crowd levels on this map are illustrative until the live crowd service is connected. Visitors can opt in to share approximate phone GPS so the map can show areas with several active app sessions.'} GPS participation does not include people who do not use or opt in to the app, so it is an activity signal rather than a total headcount.</p>
            <div className="pilgrim-modal-source"><span><UsersRound size={15} /> Opt-in GPS reports + local camera detections</span><ArrowDownRight size={15} /><strong>Approximate session activity</strong></div>
            <button className="pilgrim-modal-done" onClick={() => setShowDataNote(false)}>Got it</button>
          </div>
        </div>
      )}
      <CrowdSenseChatbot audience="visitor" />
    </div>
  );
}
