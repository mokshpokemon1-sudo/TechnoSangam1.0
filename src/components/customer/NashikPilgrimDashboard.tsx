import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  BusFront,
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  CircleHelp,
  Cross,
  ExternalLink,
  Hotel,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  TrainFront,
  Radio,
  Route,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Waves,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { UserProfile } from '../../types/auth';
import CrowdSenseChatbot from '../assistant/CrowdSenseChatbot';
import KumbhParisarGuide from './KumbhParisarGuide';
import ShirdiInstitutionGuide from './ShirdiInstitutionGuide';
import { institutions, loadOperationsStore, saveOperationsStore, shirdiGates, shirdiReligiousNodes, type IncidentRecord, type VisitorRegistration } from '../../lib/operations-data';
import { mapPointDirections, parisarMapLayerMeta, parisarMapPoints, shirdiMapReference, type ParisarMapCategory } from '../../lib/parisar-map-data';
import { readNashikCrowdSnapshot, RegionalCrowdSnapshot } from '../../lib/crowdSnapshot';
import {
  crowdLevel,
  isInsideNashikMap,
  mapPosition,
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

const demoCrowdOffsets = [
  [-4.8, -5.2], [-2.4, -5.2], [0, -5.2], [2.4, -5.2], [4.8, -5.2],
  [-6, -2.8], [-3.6, -2.8], [-1.2, -2.8], [1.2, -2.8], [3.6, -2.8], [6, -2.8],
  [-4.8, -0.4], [-2.4, -0.4], [2.4, -0.4], [4.8, -0.4],
  [-6, 2.4], [-3.6, 2.4], [3.6, 2.4], [6, 2.4],
  [-4.8, 5.2], [-2.4, 5.2], [0, 5.2], [2.4, 5.2], [4.8, 5.2],
] as const;

const peakDateLabel = (date: (typeof simhasthaDates)[number]) =>
  `${date.date} · ${date.event} · ${date.place}`;

const mapsLink = (destination: string, origin = 'Nashik Kumbh Mela, Nashik, Maharashtra') =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;

const officialFacilitiesUrl = 'https://simhasthamahakumbh.maharashtra.gov.in/facilities-near-me';

const parkingSpots = [
  { id: 'mumbai-road-inner', label: 'Mumbai Road Inner Parking', name: 'Mahamarg Bus Stand inner parking, Nashik', latitude: 19.986748, longitude: 73.782715 },
  { id: 'pune-road-inner', label: 'Pune Road Inner Parking 1', name: 'ISP Ground inner parking, Nashik', latitude: 19.968794, longitude: 73.82684 },
  { id: 'peth-dindori-inner', label: 'Peth & Dindori Road Inner Parking 1 and 2', name: 'Peth-Dindori inner parking, Nashik', latitude: 20.036014, longitude: 73.769331 },
] as const;

const firstAidSpots = [
  { id: 'ramtirth-clinic', label: 'Ramtirth First Aid Clinic', name: 'Ramtirth', detail: 'Temporary clinic (OPD)', latitude: 20.008397, longitude: 73.792208 },
  { id: 'nashik-road-clinic', label: 'Nashik Road Station First Aid Clinic', name: 'Nashik Road Railway Station (Sinnar Phata side)', detail: 'Temporary clinic (OPD)', latitude: 19.949504, longitude: 73.843389 },
] as const;

const mapFacilities = [
  ...parkingSpots.map((spot) => ({ ...spot, category: 'Parking' as const, detail: 'Planning map pin; verify the current entrance and location with NTKMA' })),
  ...firstAidSpots.map((spot) => ({ ...spot, category: 'First aid' as const })),
];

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
}

export default function NashikPilgrimDashboard({
  user,
  onLogout,
  onSwitchToAdmin,
}: NashikPilgrimDashboardProps) {
  const [activeDestinationId, setActiveDestinationId] = useState<DestinationId | null>(null);
  const [travelMode, setTravelMode] = useState<TransportMode>('bus');
  const [routeOrigin, setRouteOrigin] = useState('Nashik Road Railway Station');
  const [selectedStayId, setSelectedStayId] = useState('nearby');
  const [mapZoom, setMapZoom] = useState(1);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [selectedMapPointId, setSelectedMapPointId] = useState<string | null>(null);
  const [mapLayers, setMapLayers] = useState<Record<ParisarMapCategory, boolean>>({ ghat: false, 'proposed-ghat': false, parking: true, station: false });
  const [plannedDate, setPlannedDate] = useState(simhasthaDates[0].id);
  const [approxVisitDate, setApproxVisitDate] = useState('');
  const [travelRoute, setTravelRoute] = useState('Mumbai → Nashik → Shirdi → Vani → Trimbakeshwar');
  const [travelAlreadyBooked, setTravelAlreadyBooked] = useState(false);
  const [selectedDarshanPasses, setSelectedDarshanPasses] = useState<Record<'shirdi' | 'trimbakeshwar', boolean>>({ shirdi: false, trimbakeshwar: false });
  const [vaniVisitOption, setVaniVisitOption] = useState<'none' | 'pass' | 'free-climb'>('none');
  const [visitorGroupSize, setVisitorGroupSize] = useState(1);
  const [visitorArrivalTime, setVisitorArrivalTime] = useState('');
  const [visitorPassCategory, setVisitorPassCategory] = useState('General Darshan');
  const [visitorVehicleType, setVisitorVehicleType] = useState('None');
  const [visitorVehicleCount, setVisitorVehicleCount] = useState(0);
  const [visitorAssistance, setVisitorAssistance] = useState('');
  const [visitorLanguage, setVisitorLanguage] = useState<'English' | 'Hindi' | 'Marathi'>('English');
  const [visitorRegistrationId, setVisitorRegistrationId] = useState('');
  const [visitorRegistrationMessage, setVisitorRegistrationMessage] = useState('');
  const [visitorHelp, setVisitorHelp] = useState({ type: 'Crowd congestion', location: '', details: '' });
  const [visitorHelpMessage, setVisitorHelpMessage] = useState('');
  const [flow, setFlow] = useState(initialFlow);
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
  const selectedPassSummary = [
    selectedDarshanPasses.shirdi ? 'Shirdi: ₹200 pass selected' : 'Shirdi: No pass selected',
    vaniVisitOption === 'pass' ? 'Vani: ₹195 pass selected' : vaniVisitOption === 'free-climb' ? 'Vani: Free entry selected (planning to climb)' : 'Vani: No pass selected',
    selectedDarshanPasses.trimbakeshwar ? 'Trimbakeshwar: ₹200 pass selected' : 'Trimbakeshwar: No pass selected',
  ];
  const registrationLabels = registrationCopy[visitorLanguage];
  const showFacilityMarkers = mapZoom >= 1.25;
  const selectedMapFacility = mapFacilities.find((facility) => facility.id === selectedFacilityId) ?? null;
  const selectedReferencePoint = parisarMapPoints.find((point) => point.id === selectedMapPointId) ?? null;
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
      setCrowdApiAvailable(true);
      setLocationShareStatus('sharing');
    } catch {
      setCrowdApiAvailable(false);
      setLocationShareStatus('api-unavailable');
    }
  };

  const stopLocationSharing = () => {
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

    setIsSharingLocation(true);
    setLocationShareStatus('requesting');
    locationSessionIdRef.current = crypto.randomUUID();
    locationWatchRef.current = navigator.geolocation.watchPosition(
      (position) => {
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

  const selectedFlow = activeDestinationId ? flow[activeDestinationId] : flow.kumbh;
  const selectedLabel = activeDestination?.shortName ?? 'Nashik Kumbh';
  const kumbhPosition = mapPosition(regionalLandmarks.kumbh.latitude, regionalLandmarks.kumbh.longitude);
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

  const submitVisitorRegistration = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!approxVisitDate || !visitorArrivalTime) {
      setVisitorRegistrationMessage(registrationLabels.required);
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

  return (
    <div className="pilgrim-app">
      <header className="pilgrim-header">
        <a className="pilgrim-brand" href="#home" aria-label="CrowdSense home">
          <span className="pilgrim-brand-mark"><Waves size={20} strokeWidth={1.8} /></span>
          <span className="pilgrim-brand-copy"><strong>CrowdSense</strong><small>PILGRIM JOURNEY PLANNER</small></span>
        </a>

        <nav className="pilgrim-nav" aria-label="Main navigation">
          <a href="#map">Live map</a>
          <a href="#places">Sacred places</a>
          <a href="#shirdi-guide">Shirdi guide</a>
          <a href="#parisar-guide">Kumbh guide</a>
          <a href="#journey">Travel & stay</a>
        </nav>

        <div className="pilgrim-header-actions">
          <span className="pilgrim-event-tag"><span /> SIMHASTHA 2027</span>
          <button className="pilgrim-user-button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
            <img src={user.avatar} alt="" />
            <span>{user.name.split(' ')[0]}</span>
            <ChevronRight size={14} className={menuOpen ? 'rotate-down' : ''} />
          </button>
          {menuOpen && (
            <div className="pilgrim-user-menu">
              {onSwitchToAdmin && <button onClick={onSwitchToAdmin}>Operations dashboard</button>}
              <button onClick={onLogout}>Sign out</button>
            </div>
          )}
        </div>
      </header>

      <main id="home" className="pilgrim-main">
        <section className="pilgrim-intro">
          <div className="pilgrim-intro-copy">
            <div className="pilgrim-eyebrow"><span className="pilgrim-eyebrow-line" /> NASHIK · TRIMBAKESHWAR · MAHARASHTRA</div>
            <h1>Nashik<br /><em>Simhastha.</em></h1>
            <p>Plan a thoughtful visit around the Godavari with regional crowd-flow guidance, routes, and nearby sacred places.</p>
            <div className="pilgrim-intro-meta">
              <span><CalendarDays size={15} /> Nashik Simhastha · 2027</span>
              <a href={officialSimhasthaCalendarUrl} target="_blank" rel="noreferrer">Official calendar <ExternalLink size={12} /></a>
            </div>
          </div>
          <div className="pilgrim-intro-aside">
            <div className="pilgrim-aside-icon"><Sparkles size={17} /></div>
            <div className="pilgrim-aside-label">YOUR DATE OF VISIT</div>
            <label className="pilgrim-date-select">
              <select value={plannedDate} onChange={(event) => setPlannedDate(event.target.value)} aria-label="Choose a major bathing date">
                {simhasthaDates.map((date) => <option key={date.id} value={date.id}>{peakDateLabel(date)}</option>)}
              </select>
              <ChevronRight size={15} />
            </label>
            <div className="pilgrim-aside-foot"><span className="pilgrim-calendar-dot" /> {selectedDate.event} · allow extra time</div>
          </div>
        </section>

        <section className="pilgrim-status-strip" aria-label="Crowd summary">
          <div className="pilgrim-live-status">
            <div className="pilgrim-live-pulse"><Radio size={16} /></div>
            <div><span className="pilgrim-stat-label">{crowdSummary && !activeDestinationId ? 'LIVE GPS SIGNAL' : 'REGIONAL FLOW'}</span><strong>{crowdSummary && !activeDestinationId ? regionalCrowdLabel : flowLabel(selectedFlow)}</strong></div>
            <div className="pilgrim-live-divider" />
            <div className="pilgrim-stat-sub"><span>{crowdSummary && !activeDestinationId ? 'Opt-in app sessions' : 'Planning view'}</span><strong>{crowdSummary && !activeDestinationId ? `${crowdSummary.activeParticipants} sharing in region` : selectedLabel}</strong></div>
          </div>
          <div className="pilgrim-stat"><span className="pilgrim-stat-icon warm"><UsersRound size={16} /></span><span><small>{crowdSummary && !activeDestinationId ? 'GPS APP SESSIONS' : 'FLOW INDEX'}</small><strong>{crowdSummary && !activeDestinationId ? crowdSummary.activeParticipants : selectedFlow}<i>{crowdSummary && !activeDestinationId ? 'sharing' : '/100'}</i></strong></span></div>
          <div className="pilgrim-stat"><span className="pilgrim-stat-icon green"><Route size={16} /></span><span><small>NEARBY PLACES</small><strong>3 <i>destinations</i></strong></span></div>
          <div className="pilgrim-stat pilgrim-updated"><span><small>LAST REFRESH</small><strong>{displayedUpdatedAt || '—'}</strong></span><button onClick={() => setIsFeedPaused((paused) => !paused)} aria-label={isFeedPaused ? 'Resume demo flow updates' : 'Pause demo flow updates'}>{isFeedPaused ? <Play size={14} /> : <Pause size={14} />}{isFeedPaused ? 'Resume' : 'Pause'}</button></div>
        </section>

        <section id="map" className="pilgrim-workspace">
          <div className="pilgrim-map-card">
            <div className="pilgrim-section-heading pilgrim-map-heading">
              <div><span className="pilgrim-section-kicker">EXPLORE THE REGION</span><h2>One sacred journey, many paths.</h2></div>
              <div className="pilgrim-map-tools">
                <span className="pilgrim-map-legend"><i /> {crowdSummary ? `${crowdSummary.activeParticipants} GPS sessions · ${demoCrowdOffsets.length} demo people` : crowdApiAvailable === false ? `GPS offline · ${demoCrowdOffsets.length} demo people` : `GPS crowd feed · ${demoCrowdOffsets.length} demo people`}</span>
                <button className={`pilgrim-location-button ${isSharingLocation ? 'is-sharing' : ''}`} onClick={toggleLocationSharing} aria-pressed={isSharingLocation}>
                  <LocateFixed size={14} /> {isSharingLocation ? 'Stop sharing' : 'Share my location'}
                </button>
              </div>
            </div>

            <div className="pilgrim-map" role="group" aria-label={`Schematic regional map with ${demoCrowdOffsets.length} demo people, GPS crowd cells, official Kumbh ghat and parking map layers, and Shirdi regional context`}>
              <div className="pilgrim-map-scene" style={{ transform: `scale(${mapZoom})`, transformOrigin: `${kumbhPosition.x}% ${kumbhPosition.y}%` }}>
              <svg className="pilgrim-map-art" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                  <pattern id="map-dots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#b6bba9" opacity=".36" /></pattern>
                  <linearGradient id="map-wash" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#edf0e6" /><stop offset="1" stopColor="#e4ebdf" /></linearGradient>
                </defs>
                <rect width="1000" height="600" fill="url(#map-wash)" />
                <rect width="1000" height="600" fill="url(#map-dots)" />
                <path d="M70 478 C188 446 212 372 322 384 C404 393 458 472 553 437 C655 400 667 328 763 344 C833 355 908 403 1000 379" fill="none" stroke="#d6dfd0" strokeWidth="78" opacity=".65" />
                <path d="M70 478 C188 446 212 372 322 384 C404 393 458 472 553 437 C655 400 667 328 763 344 C833 355 908 403 1000 379" fill="none" stroke="#aac3b8" strokeWidth="3" opacity=".8" />
                <path d="M45 175 C211 214 320 244 441 303 S679 389 949 515" fill="none" stroke="#fffdf5" strokeWidth="20" />
                <path d="M45 175 C211 214 320 244 441 303 S679 389 949 515" fill="none" stroke="#c7b99e" strokeWidth="2" strokeDasharray="4 8" />
                <path d="M201 54 C260 162 371 213 467 284 C553 349 580 453 625 575" fill="none" stroke="#fffdf5" strokeWidth="15" />
                <path d="M201 54 C260 162 371 213 467 284 C553 349 580 453 625 575" fill="none" stroke="#c7b99e" strokeWidth="2" strokeDasharray="4 8" />
                <path d="M134 526 C234 455 311 391 459 310 C537 267 660 235 839 153" fill="none" stroke="#fffdf5" strokeWidth="13" />
                <path d="M134 526 C234 455 311 391 459 310 C537 267 660 235 839 153" fill="none" stroke="#c7b99e" strokeWidth="2" strokeDasharray="4 8" />
                <path d="M472 314 Q356 264 290 252 Q253 184 240 126" fill="none" stroke="#c95e3f" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" opacity=".82" />
                <path d="M472 314 Q385 345 300 251" fill="none" stroke="#c95e3f" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" opacity=".82" />
                <path d="M472 314 Q661 371 770 450" fill="none" stroke="#c95e3f" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" opacity=".82" />
                <g fill="none" stroke="#c2ccb9" strokeWidth="1.3" opacity=".65"><path d="M70 95q105-51 192 7t185-2"/><path d="M594 78q86-46 185-2t150-13"/><path d="M695 530q93-57 189 6t115-14"/><path d="M65 314q98-53 184 2t115-16"/></g>
                <text x="755" y="257" fill="#84927f" fontSize="12" letterSpacing="2">GODAVARI</text>
                <text x="714" y="286" fill="#84927f" fontSize="10" letterSpacing="1.4">RIVER CORRIDOR</text>
                <text x="78" y="553" fill="#8c9383" fontSize="11" letterSpacing="1.7">WESTERN GHATS</text>
                <text x="782" y="547" fill="#8c9383" fontSize="11" letterSpacing="1.7">AHMEDNAGAR DISTRICT</text>
              </svg>

              <div className="pilgrim-demo-crowd" role="img" aria-label={`${demoCrowdOffsets.length} illustrative demo people near Nashik Kumbh; not live GPS data`}>
                {demoCrowdOffsets.map(([xOffset, yOffset], index) => (
                  <span key={index} className="pilgrim-demo-person" style={{ left: `${kumbhPosition.x + xOffset}%`, top: `${kumbhPosition.y + yOffset}%` }} aria-hidden="true">
                    <svg viewBox="0 0 16 24" focusable="false">
                      <circle cx="8" cy="4" r="3" fill="currentColor" />
                      <path d="M8 8c-2.2 0-3.8 1.5-3.8 3.6v3.5c0 .9.7 1.6 1.6 1.6h.4l-.8 5.4c-.1.8.5 1.5 1.3 1.5.7 0 1.3-.5 1.4-1.2l.5-3.3.5 3.3c.1.7.7 1.2 1.4 1.2.8 0 1.4-.7 1.3-1.5l-.8-5.4h.4c.9 0 1.6-.7 1.6-1.6v-3.5C11.8 9.5 10.2 8 8 8Z" fill="currentColor" />
                    </svg>
                  </span>
                ))}
              </div>

              {showFacilityMarkers && !mapLayers.parking && parkingSpots.map((spot) => {
                const position = mapPosition(spot.latitude, spot.longitude);
                return (
                  <button key={spot.id} type="button" className={`pilgrim-facility-marker parking ${selectedFacilityId === spot.id ? 'is-selected' : ''}`} style={{ left: `${position.x}%`, top: `${position.y}%`, transform: `translate(-50%, -50%) scale(${1 / mapZoom})` }} onClick={() => { setSelectedMapPointId(null); setSelectedFacilityId(spot.id); }} aria-label={`Planning parking pin: ${spot.name}`} title={spot.name}>
                    <span><CarFront size={15} /></span>
                  </button>
                );
              })}

              {showFacilityMarkers && firstAidSpots.map((spot) => {
                const position = mapPosition(spot.latitude, spot.longitude);
                return (
                  <button key={spot.id} type="button" className={`pilgrim-facility-marker first-aid ${selectedFacilityId === spot.id ? 'is-selected' : ''}`} style={{ left: `${position.x}%`, top: `${position.y}%`, transform: `translate(-50%, -50%) scale(${1 / mapZoom})` }} onClick={() => { setSelectedMapPointId(null); setSelectedFacilityId(spot.id); }} aria-label={`First aid planning reference: ${spot.name}, ${spot.detail}`} title={`${spot.name} · ${spot.detail}`}>
                    <span><Cross size={15} /></span>
                  </button>
                );
              })}

              {showFacilityMarkers && parisarMapPoints.filter((point) => mapLayers[point.category]).map((point) => {
                const position = mapPosition(point.latitude, point.longitude);
                const PointIcon = point.category === 'parking' ? CarFront : point.category === 'station' ? TrainFront : Waves;
                return (
                  <button key={point.id} type="button" className={`pilgrim-facility-marker ${point.category} ${selectedMapPointId === point.id ? 'is-selected' : ''}`} style={{ left: `${position.x}%`, top: `${position.y}%`, transform: `translate(-50%, -50%) scale(${1 / mapZoom})` }} onClick={() => { setSelectedFacilityId(null); setSelectedMapPointId(point.id); }} aria-label={`${point.name} · ${point.detail}`} title={`${point.name} · ${point.detail}`}>
                    <span><PointIcon size={15} /></span>
                  </button>
                );
              })}

              {crowdSummary?.cells.map((cell) => {
                const position = mapPosition(cell.latitude, cell.longitude);
                const diameter = Math.min(116, 52 + Math.sqrt(cell.participants) * 5);
                return (
                  <div
                    key={`${cell.latitude}:${cell.longitude}`}
                    className={`pilgrim-crowd-cell crowd-${crowdLevel(cell.participants).toLowerCase()}`}
                    style={{ left: `${position.x}%`, top: `${position.y}%`, width: `${diameter}px`, height: `${diameter}px` }}
                    role="img"
                    aria-label={`${crowdLevel(cell.participants)} area, ${cell.participants} opted-in app sessions in an approximate 500 metre zone`}
                    title={`${crowdLevel(cell.participants)} · ${cell.participants} app sessions in this approximate area`}
                  >
                    <span>{cell.participants}</span>
                  </div>
                );
              })}

              {ownLocation && (() => {
                const position = mapPosition(ownLocation.latitude, ownLocation.longitude);
                return <div className="pilgrim-own-location" style={{ left: `${position.x}%`, top: `${position.y}%` }} role="img" aria-label="Your approximate location" title="Your approximate location"><span /></div>;
              })()}

              <button className={`pilgrim-map-marker pilgrim-marker-kumbh ${activeDestinationId === null ? 'is-selected' : ''}`} style={{ left: `${kumbhPosition.x}%`, top: `${kumbhPosition.y}%` }} onClick={() => selectDestination(null)} aria-label="Nashik Kumbh Mela event zone. Select to explore nearby places">
                <span className="pilgrim-marker-ring"><span className="pilgrim-marker-core"><Waves size={17} /></span></span>
                <span className="pilgrim-marker-label"><strong>Nashik Kumbh</strong><small>{crowdSummary ? 'Event zone · GPS overlay' : `Simhastha · ${flowLabel(flow.kumbh)}`}</small></span>
              </button>
              {destinations.map((destination) => {
                const position = mapPosition(regionalLandmarks[destination.id].latitude, regionalLandmarks[destination.id].longitude);
                return (
                  <button key={destination.id} className={`pilgrim-map-marker ${activeDestinationId === destination.id ? 'is-selected' : ''}`} style={{ left: `${position.x}%`, top: `${position.y}%` }} onClick={() => selectDestination(destination.id)} aria-label={`${destination.name}, flow index ${flow[destination.id]}. Show travel and accommodation`}>
                    <span className={`pilgrim-marker-ring flow-${flowLabel(flow[destination.id]).toLowerCase().replace(' ', '-')}`}><span className="pilgrim-marker-core"><MapPin size={15} /></span></span>
                    <span className="pilgrim-marker-label"><strong>{destination.shortName}</strong><small>{destination.id === 'shirdi' ? 'Regional town context · not a gate pin' : `${destination.distance} · ${flowLabel(flow[destination.id])}`}</small></span>
                  </button>
                );
              })}
              </div>

              <div className="pilgrim-map-zoom" role="group" aria-label="Map zoom controls">
                <button type="button" onClick={() => setMapZoom((zoom) => Math.min(2.5, Number((zoom + 0.25).toFixed(2))))} disabled={mapZoom >= 2.5} aria-label="Zoom in to enable official map layers" title="Zoom in"><ZoomIn size={15} /></button>
                <span aria-live="polite">{mapZoom.toFixed(1)}×</span>
                <button type="button" onClick={() => setMapZoom((zoom) => Math.max(1, Number((zoom - 0.25).toFixed(2))))} disabled={mapZoom <= 1} aria-label="Zoom out" title="Zoom out"><ZoomOut size={15} /></button>
              </div>
              {(showFacilityMarkers || selectedReferencePoint || activeDestinationId === 'shirdi') && (
                <div className="pilgrim-map-service-panel" aria-live="polite">
                  {showFacilityMarkers && <>
                    <strong>Official Kumbh map layers</strong>
                    <div className="pilgrim-map-layer-controls" aria-label="Official map layers">
                      {(Object.keys(parisarMapLayerMeta) as ParisarMapCategory[]).map((category) => (
                        <button key={category} type="button" aria-pressed={mapLayers[category]} className={mapLayers[category] ? 'is-active' : ''} onClick={() => setMapLayers((current) => ({ ...current, [category]: !current[category] }))}>
                          {parisarMapLayerMeta[category].label} · {parisarMapLayerMeta[category].count}
                        </button>
                      ))}
                    </div>
                  </>}
                  {selectedReferencePoint ? <><strong>{selectedReferencePoint.name}</strong><small>{selectedReferencePoint.centre} · {selectedReferencePoint.latitude.toFixed(5)}, {selectedReferencePoint.longitude.toFixed(5)} · {selectedReferencePoint.detail}</small><a href={mapPointDirections(selectedReferencePoint)} target="_blank" rel="noreferrer">Open official map target <ExternalLink size={10} /></a></>
                    : selectedMapFacility ? <><strong>{selectedMapFacility.name}</strong><small>{selectedMapFacility.category} · {selectedMapFacility.detail}</small><a href={mapPointDirections(selectedMapFacility)} target="_blank" rel="noreferrer">Open map target <ExternalLink size={10} /></a></>
                      : activeDestinationId === 'shirdi' ? <><strong>{shirdiMapReference.label}</strong><small>{shirdiMapReference.detail}</small><small>Brief-listed points: {shirdiGates.slice(0, 3).map((gate) => gate.gate.split(' · ')[0]).join(' · ')}. The six temple-circuit nodes are listed below, not plotted as GPS pins.</small><a href={shirdiMapReference.sourceHref} target="_blank" rel="noreferrer">Sansthan temple complex reference <ExternalLink size={10} /></a><a href="#shirdi-guide">Open Shirdi map and circuit notes <ExternalLink size={10} /></a><details className="pilgrim-map-shirdi-nodes"><summary>Show temple-circuit nodes</summary>{shirdiReligiousNodes.filter((node) => !node.regional).map((node) => <a key={node.id} href={facilityDirectionsLink(node.mapsName)} target="_blank" rel="noreferrer">{node.name}</a>)}</details></>
                        : <small>Planning pins are not live occupancy or approved event-day directions. Use current authority signs and advisories.</small>}
                </div>
              )}
              <div className="pilgrim-map-note"><LocateFixed size={13} /> Schematic planning map · zoom for mapped reference layers</div>
              <a className="pilgrim-map-directions" href={mapsLink(routeDestinationName, routeOriginLabel)} target="_blank" rel="noreferrer"><Navigation size={13} /> Open map directions <ExternalLink size={11} /></a>
            </div>
            <div className="pilgrim-location-status" role="status" aria-live="polite"><LocateFixed size={13} /><span>{locationStatusMessage}</span></div>
            <div className="pilgrim-map-footer"><span><span className="pilgrim-legend-dot crowded" />Crowded · 15+</span><span><span className="pilgrim-legend-dot busy" />Busy · 6–14</span><span><span className="pilgrim-legend-dot moderate" />Moderate · 3–5</span><span><span className="pilgrim-legend-dot calm" />Under 3 hidden</span><span className="pilgrim-demo-legend"><UsersRound size={11} />Demo people · not live GPS</span><a className="pilgrim-facilities-source" href={officialFacilitiesUrl} target="_blank" rel="noreferrer">Official facilities map <ExternalLink size={10} /></a><span className="pilgrim-map-date"><CalendarDays size={13} /> {peakLabel}</span></div>
          </div>

          <aside id="places" className="pilgrim-nearby-card">
            <div className="pilgrim-nearby-top"><div><span className="pilgrim-section-kicker">AROUND THE KUMBH</span><h2>Nearby sacred places</h2></div><span className="pilgrim-place-count">03</span></div>
            <p className="pilgrim-nearby-copy">Select a place to see current flow, travel options, and stays.</p>
            <div className="pilgrim-place-list">
              {destinations.map((destination, index) => (
                <button key={destination.id} className={`pilgrim-place-row ${activeDestinationId === destination.id ? 'is-active' : ''}`} onClick={() => selectDestination(destination.id)}>
                  <span className="pilgrim-place-number">0{index + 1}</span>
                  <span className="pilgrim-place-main"><strong>{destination.shortName}</strong><small>{destination.deity} · {destination.distance}</small></span>
                  <span className={`pilgrim-flow-pill flow-text-${flowLabel(flow[destination.id]).toLowerCase().replace(' ', '-')}`}><i />{flowLabel(flow[destination.id])}</span>
                  <ChevronRight size={15} className="pilgrim-row-arrow" />
                </button>
              ))}
            </div>
            <div className="pilgrim-live-callout">
              <div className="pilgrim-callout-icon"><ShieldCheck size={16} /></div>
              <div><strong>Plan with room to breathe</strong><span>Choose a quieter time or allow extra travel time on bathing days.</span></div>
            </div>
            <a className="pilgrim-official-link" href="#parisar-guide">Explore ghats, parking and access details <ArrowRight size={14} /></a>
            {activeDestinationId === 'shirdi' && <a className="pilgrim-official-link" href="#shirdi-guide">Explore Shirdi temple, gates and local circuit <ArrowRight size={14} /></a>}
            <a className="pilgrim-official-link" href="https://simhasthamahakumbh.maharashtra.gov.in/live-event-schedule" target="_blank" rel="noreferrer">See official event schedule <ArrowRight size={14} /></a>
          </aside>
        </section>

        <KumbhParisarGuide />
        <ShirdiInstitutionGuide />

        <section id="journey" className="pilgrim-journey-section">
          <div className="pilgrim-section-heading pilgrim-journey-heading">
            <div><span className="pilgrim-section-kicker">CUSTOMIZE YOUR VISIT</span><h2>Travel & Darshan Pass Booking</h2></div>
            {activeDestination && <a href={activeDestination.infoUrl} target="_blank" rel="noreferrer" className="pilgrim-place-info-link">Place information <ExternalLink size={12} /></a>}
          </div>

          <div className="pilgrim-travel-grid">
            <article className="pilgrim-travel-card">
              <div className="pilgrim-card-topline"><span className="pilgrim-card-icon"><Route size={17} /></span><span className="pilgrim-card-overline">ROUTE & TRANSPORT</span><span className="pilgrim-distance-chip">{activeDestination?.distance ?? 'Nashik'}</span></div>
              <div className="pilgrim-trip-fields">
                <label className="pilgrim-trip-field"><span>Starting point</span><input value={routeOrigin} onChange={(event) => setRouteOrigin(event.currentTarget.value)} placeholder="City, station or landmark" /></label>
                <label className="pilgrim-trip-field"><span>Destination</span><select value={activeDestinationId ?? 'kumbh'} onChange={(event) => selectDestination(event.currentTarget.value === 'kumbh' ? null : event.currentTarget.value as DestinationId)}>
                  <option value="kumbh">Nashik Kumbh Mela</option>
                  {destinations.map((destination) => <option key={destination.id} value={destination.id}>{destination.shortName}</option>)}
                </select></label>
                <label className="pilgrim-trip-field"><span>Visit date</span><select value={plannedDate} onChange={(event) => setPlannedDate(event.currentTarget.value)}>
                  {simhasthaDates.map((date) => <option key={date.id} value={date.id}>{date.date} · {date.event}</option>)}
                </select></label>
              </div>
              <h3>{routeOriginLabel} → {routeDestinationLabel}</h3>
              <p className="pilgrim-travel-muted">{activeDestination ? `${activeDestination.deity} · ${activeDestination.driveTime} by road, traffic dependent.` : 'Nashik Kumbh Mela · follow current event-day traffic guidance.'}</p>
              <div className="pilgrim-mode-switch pilgrim-mode-switch-many" role="group" aria-label="Choose travel mode">
                <button className={travelMode === 'bus' ? 'selected' : ''} onClick={() => setTravelMode('bus')}><BusFront size={14} /> State bus</button>
                <button className={travelMode === 'train' ? 'selected' : ''} onClick={() => setTravelMode('train')}><TrainFront size={14} /> Train + local</button>
                <button className={travelMode === 'own-vehicle' ? 'selected' : ''} onClick={() => setTravelMode('own-vehicle')}><CarFront size={14} /> Private vehicle</button>
                <button className={travelMode === 'car' ? 'selected' : ''} onClick={() => setTravelMode('car')}><ArrowDownRight size={14} /> Other</button>
              </div>
              <div className="pilgrim-route-advice">
                {travelMode === 'bus' ? <BusFront size={17} /> : travelMode === 'train' ? <TrainFront size={17} /> : <CarFront size={17} />}
                <span>{routeTravelAdvice}</span>
              </div>
              <div className="pilgrim-estimated-journey"><span>Journey estimate</span><strong>{routeTravelTime}</strong><small>{travelModeLabel[travelMode]} · times and service may change</small></div>
              <a className="pilgrim-action-link" href={routeTravelUrl} target="_blank" rel="noreferrer">{routeTravelAction} <ArrowRight size={14} /></a>
            </article>

            <article className="pilgrim-travel-card pilgrim-stay-card">
              <div className="pilgrim-card-topline"><span className="pilgrim-card-icon green"><Hotel size={17} /></span><span className="pilgrim-card-overline">ACCOMMODATION</span><span className="pilgrim-stay-check"><Check size={12} /> {selectedStay.official ? 'TRUST / OFFICIAL' : 'LIVE MAP SEARCH'}</span></div>
              <label className="pilgrim-trip-field"><span>Stay option near {routeDestinationLabel}</span><select value={selectedStay.id} onChange={(event) => setSelectedStayId(event.currentTarget.value)}>
                {stayOptions.map((stay) => <option key={stay.id} value={stay.id}>{stay.label}</option>)}
              </select></label>
              <h3>{selectedStay.label}</h3>
              <p className="pilgrim-travel-muted">{selectedStay.description}</p>
              <div className="pilgrim-stay-note"><CircleHelp size={15} /><span>Room availability and event access may change. Confirm directly before booking; this planner does not reserve a room.</span></div>
              <a className="pilgrim-action-link" href={selectedStay.href} target="_blank" rel="noreferrer">{selectedStay.official ? 'View official stay information' : 'Browse hotel and stay listings'} <ArrowRight size={14} /></a>
            </article>

            <article className="pilgrim-travel-card pilgrim-flow-card">
              <div className="pilgrim-card-topline"><span className="pilgrim-card-icon warm"><Radio size={17} /></span><span className="pilgrim-card-overline">VISITOR FLOW</span><button className="pilgrim-info-button" onClick={() => setShowDataNote(true)} aria-label="About crowd data"><CircleHelp size={15} /></button></div>
              <div className="pilgrim-flow-reading"><strong>{selectedFlow}</strong><span>/100</span><em>{flowLabel(selectedFlow)}</em></div>
              <div className="pilgrim-flow-meter"><span style={{ width: `${selectedFlow}%` }} /></div>
              <p className="pilgrim-travel-muted">Flow index at {selectedLabel}. Use this as a planning signal, not a queue-time promise.</p>
              <div className="pilgrim-flow-foot"><span><span className="pilgrim-small-live-dot" />Demo flow</span><span>Updated {lastUpdated || '—'}</span></div>
            </article>
          </div>

          <article className="pilgrim-booking-card">
            <div className="pilgrim-booking-title"><span className="pilgrim-card-icon"><Check size={16} /></span><div><span className="pilgrim-card-overline">1 · SELECT YOUR PASS</span><h3>Choose darshan passes for your trip</h3></div></div>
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
            <p className="pilgrim-booking-disclaimer"><CircleHelp size={14} /> Demo itinerary only. Pass selections do not take payment or issue an official darshan ticket.</p>

            <div className="pilgrim-booking-travel-heading"><span className="pilgrim-card-overline">2 · TRAVEL DETAILS</span></div>
            <div className="pilgrim-booking-fields">
              <label className="pilgrim-trip-field"><span>Where are you travelling from?</span><input value={routeOrigin} onChange={(event) => setRouteOrigin(event.currentTarget.value)} placeholder="City, station or landmark" /></label>
              <label className="pilgrim-trip-field"><span>Approximate date of visit</span><input type="date" value={approxVisitDate} onChange={(event) => { setApproxVisitDate(event.currentTarget.value); setVisitorRegistrationId(''); }} /></label>
              <label className="pilgrim-trip-field pilgrim-route-field"><span>Travel route</span><input value={travelRoute} onChange={(event) => setTravelRoute(event.currentTarget.value)} placeholder="Mumbai → Nashik → Shirdi → Vani" /></label>
              <label className="pilgrim-trip-field"><span>Mode of transport</span><select value={travelMode} onChange={(event) => setTravelMode(event.currentTarget.value as TransportMode)}>
                <option value="bus">Bus</option><option value="train">Train</option><option value="own-vehicle">Private Vehicle</option><option value="car">Other</option>
              </select></label>
              <fieldset className="pilgrim-travel-booked"><legend>Have you already booked your travel?</legend>
                <label><input type="radio" name="travel-booked" checked={travelAlreadyBooked} onChange={() => setTravelAlreadyBooked(true)} /><span>Yes</span></label>
                <label><input type="radio" name="travel-booked" checked={!travelAlreadyBooked} onChange={() => setTravelAlreadyBooked(false)} /><span>No</span></label>
              </fieldset>
            </div>

            <div className="pilgrim-booking-travel-heading"><span className="pilgrim-card-overline">3 · VISITOR REGISTRATION & ROUTEPASS REQUEST</span></div>
            <form className="pilgrim-booking-fields" onSubmit={submitVisitorRegistration}>
              <label className="pilgrim-trip-field"><span>{registrationLabels.group}</span><input type="number" min="1" max="100" value={visitorGroupSize} onChange={(event) => { setVisitorGroupSize(Number(event.currentTarget.value)); setVisitorRegistrationId(''); }} /></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.arrival}</span><input type="time" value={visitorArrivalTime} onChange={(event) => { setVisitorArrivalTime(event.currentTarget.value); setVisitorRegistrationId(''); }} /></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.category}</span><select value={visitorPassCategory} onChange={(event) => { setVisitorPassCategory(event.currentTarget.value); setVisitorRegistrationId(''); }}>
                <option>General Darshan</option><option>Paid Darshan request</option><option>Senior citizen assistance request</option><option>Divyang / accessibility request</option><option>Special access request</option><option>Authorized VIP request</option>
              </select></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.vehicle}</span><select value={visitorVehicleType} onChange={(event) => setVisitorVehicleType(event.currentTarget.value)}><option>None</option><option>Private car</option><option>Taxi / auto</option><option>Bus</option><option>Two-wheeler</option><option>Train transfer</option><option>Other</option></select></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.vehicles}</span><input type="number" min="0" max="20" value={visitorVehicleCount} onChange={(event) => setVisitorVehicleCount(Number(event.currentTarget.value))} /></label>
              <label className="pilgrim-trip-field"><span>{registrationLabels.language}</span><select value={visitorLanguage} onChange={(event) => setVisitorLanguage(event.currentTarget.value as 'English' | 'Hindi' | 'Marathi')}><option value="English">English</option><option value="Hindi">हिन्दी</option><option value="Marathi">मराठी</option></select></label>
              <label className="pilgrim-trip-field pilgrim-route-field"><span>{registrationLabels.assistance}</span><input value={visitorAssistance} onChange={(event) => setVisitorAssistance(event.currentTarget.value)} placeholder="Wheelchair, mobility support, group help…" /></label>
              <button className="pilgrim-booking-submit" type="submit">{registrationLabels.submit} <ArrowRight size={14} /></button>
            </form>
            {visitorRegistrationMessage && <p className="pilgrim-booking-disclaimer" role="status"><CircleHelp size={14} />{visitorRegistrationMessage}</p>}
            {visitorRegistrationId && <p className="pilgrim-registration-reference"><Check size={14} />Request reference: <strong>{visitorRegistrationId}</strong> · saved on this device; no official pass or QR issued.</p>}
            <p className="pilgrim-booking-disclaimer"><ShieldCheck size={14} />Access categories are registration requests only. Eligibility, approved routes, accessible access, pass validity, payment, and gate capacity are not verified here.</p>
          </article>

          <article className="pilgrim-pass-preview" aria-live="polite">
            <div className="pilgrim-pass-heading"><span className="pilgrim-pass-icon"><Check size={17} /></span><div><span className="pilgrim-card-overline">4 · FINAL SUMMARY</span><h3>Your travel itinerary</h3></div><span className="pilgrim-pass-notice">Demo · no ticket issued</span></div>
            <div className="pilgrim-booking-summary-grid">
              <div className="pilgrim-booking-summary-block"><small>DARSHAN PASS SELECTIONS</small>{selectedPassSummary.map((line) => <span key={line}>{line}</span>)}<strong>Selected pass total: ₹{selectedPassTotal}</strong></div>
              <div className="pilgrim-booking-summary-block"><small>TRAVEL & REGISTRATION</small><span>Request: {visitorRegistrationId || 'Not submitted'}</span><span>Group: {visitorGroupSize} · {visitorPassCategory}</span><span>Travel booking: {travelAlreadyBooked ? 'Already booked' : 'Not booked yet'}</span><span>From: {routeOriginLabel}</span><span>Mode: {travelModeLabel[travelMode]}</span><span>Route: {travelRoute.trim() || 'Not provided'}</span><span>Arrival: {visitorArrivalTime || 'Not selected'} · {visitorVehicleType} × {visitorVehicleCount}</span><span>Approximate visit date: {approxVisitDate ? new Date(`${approxVisitDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not selected'}</span></div>
              <div className="pilgrim-booking-summary-block"><small>STAY & EVENT PLAN</small><span>Map destination: {routeDestinationLabel}</span><span>Stay option: {selectedStay.label}</span><span>Event reference: {selectedDate.date} · {selectedDate.event}</span></div>
            </div>
            <div className="pilgrim-pass-actions"><a className="pilgrim-action-link" href={mapsLink(routeDestinationName, routeOriginLabel)} target="_blank" rel="noreferrer">Open route directions <Navigation size={14} /></a><a className="pilgrim-action-link" href={selectedStay.href} target="_blank" rel="noreferrer">Open stay option <ExternalLink size={12} /></a></div>
          </article>
        </section>

        <section className="pilgrim-resources-section" aria-labelledby="pilgrim-resources-title">
          <div className="pilgrim-section-heading pilgrim-resources-heading">
            <div><span className="pilgrim-section-kicker">TRAVEL & STAY</span><h2 id="pilgrim-resources-title">Useful information, before you go.</h2></div>
            <p>Confirm schedules, accommodation availability, and event advisories with the official source before travelling.</p>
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
            <label className="pilgrim-trip-field"><span>Report type</span><select value={visitorHelp.type} onChange={(event) => setVisitorHelp({ ...visitorHelp, type: event.currentTarget.value })}><option>Crowd congestion</option><option>Medical assistance</option><option>Lost person</option><option>Blocked route</option><option>Parking / transport issue</option><option>Other</option></select></label>
            <label className="pilgrim-trip-field"><span>Location</span><input value={visitorHelp.location} onChange={(event) => setVisitorHelp({ ...visitorHelp, location: event.currentTarget.value })} placeholder="Zone, gate or landmark" maxLength={100} required /></label>
            <label className="pilgrim-trip-field pilgrim-help-details"><span>Brief report (do not include names or private medical details)</span><input value={visitorHelp.details} onChange={(event) => setVisitorHelp({ ...visitorHelp, details: event.currentTarget.value })} placeholder="What should onsite staff know?" maxLength={180} required /></label>
            <button className="pilgrim-booking-submit" type="submit">Save local report <ArrowRight size={14} /></button>
          </form>
          {visitorHelpMessage && <p className="pilgrim-booking-disclaimer" role="status"><CircleHelp size={14} />{visitorHelpMessage}</p>}
          <p className="pilgrim-help-warning"><Cross size={14} />For an immediate emergency, contact onsite staff or emergency services directly. This form does not dispatch help or notify the operations team.</p>
        </section>

        <section className="pilgrim-planning-note">
          <div className="pilgrim-planning-icon"><CalendarDays size={17} /></div>
          <div><strong>Peak-day planning</strong><span>{peakLabel}. Crowd movement and access routes may change; check official updates again before you travel.</span></div>
          <a href="https://simhasthamahakumbh.maharashtra.gov.in/live-updates" target="_blank" rel="noreferrer">View live updates <ArrowRight size={14} /></a>
        </section>

        <footer className="pilgrim-footer">
          <span>© CrowdSense · Nashik pilgrimage planner</span>
          <span className="pilgrim-footer-note"><span className="pilgrim-small-live-dot" /> GPS counts include opt-in app sessions only; positions are approximate and expire after 2 minutes.</span>
          <div><a href="https://simhasthamahakumbh.maharashtra.gov.in/" target="_blank" rel="noreferrer">Kumbh Authority</a><a href="https://nashik.gov.in/en/tourist-place/shree-saptashrungi-gad-vani/" target="_blank" rel="noreferrer">Nashik Tourism</a></div>
        </footer>
      </main>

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
