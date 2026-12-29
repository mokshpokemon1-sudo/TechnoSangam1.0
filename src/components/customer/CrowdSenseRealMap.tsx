import { useEffect, useRef } from 'react';
import { useLanguage } from '../../lib/language';
import type { RefObject } from 'react';
import { Circle, CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMapEvents } from 'react-leaflet';
import { divIcon } from 'leaflet';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  crowdLevel,
  regionalLandmarks,
  type CoarseLocation,
  type CrowdSummary,
} from '../../lib/crowdLocation';
import { destinations, type DestinationId } from '../../lib/crowdsense-data';
import type { DestinationCrowdSignal } from '../../lib/operations-data';
import { parisarMapPoints, type ParisarMapCategory } from '../../lib/parisar-map-data';

const demoCrowdOffsets = [
  [-4.8, -5.2], [-2.4, -5.2], [0, -5.2], [2.4, -5.2], [4.8, -5.2],
  [-6, -2.8], [-3.6, -2.8], [-1.2, -2.8], [1.2, -2.8], [3.6, -2.8], [6, -2.8],
  [-4.8, -0.4], [-2.4, -0.4], [2.4, -0.4], [4.8, -0.4],
  [-6, 2.4], [-3.6, 2.4], [3.6, 2.4], [6, 2.4],
  [-4.8, 5.2], [-2.4, 5.2], [0, 5.2], [2.4, 5.2], [4.8, 5.2],
] as const;
export const demoCrowdCount = demoCrowdOffsets.length;

const mascotLocationIcon = divIcon({
  className: 'pilgrim-map-mascot-icon',
  iconSize: [72, 86],
  iconAnchor: [36, 77],
  html: `<span class="pilgrim-map-mascot" aria-hidden="true"><svg viewBox="0 0 72 86" role="presentation" xmlns="http://www.w3.org/2000/svg"><circle class="pilgrim-mascot-location-radar" cx="36" cy="61" r="20"/><circle class="pilgrim-mascot-location-halo" cx="36" cy="61" r="16"/><path d="M22 29 26 12l8 10 3-17 7 17 8-10 3 17H22Z" fill="#D9A64C" stroke="#94632C" stroke-width="2" stroke-linejoin="round"/><path d="M24 27h24v6H24z" fill="#F7D98D" stroke="#94632C" stroke-width="1.5"/><circle cx="37" cy="27" r="2.5" fill="#FFF3C5"/><rect x="13" y="30" width="46" height="39" rx="15" fill="#F7F1E5" stroke="#A88B5D" stroke-width="2.5"/><rect x="18" y="37" width="36" height="25" rx="10" fill="#123440" stroke="#6C7770" stroke-width="1.5"/><circle cx="28" cy="49" r="3.2" fill="#62E2EC"/><circle cx="44" cy="49" r="3.2" fill="#62E2EC"/><path d="M30 56c4 3 8 3 12 0" fill="none" stroke="#62E2EC" stroke-width="2.5" stroke-linecap="round"/><path d="M32 33h10" stroke="#FFFDF7" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/><g class="pilgrim-mascot-location-wave"><path d="m54 53 7-7" stroke="#B59A70" stroke-width="5" stroke-linecap="round"/><path d="m60 46 2-8m1 8 5-5m-5 5 6 1" stroke="#F7F1E5" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="36" r="2.7" fill="#F7F1E5" stroke="#A88B5D" stroke-width="1.2"/><circle cx="69" cy="39" r="2.7" fill="#F7F1E5" stroke="#A88B5D" stroke-width="1.2"/><circle cx="70" cy="48" r="2.7" fill="#F7F1E5" stroke="#A88B5D" stroke-width="1.2"/></g><circle cx="36" cy="78" r="4" fill="#17867D" stroke="white" stroke-width="2"/></svg></span>`,
});

const facilitySymbols: Record<ParisarMapCategory, string> = {
  ghat: '≈',
  'proposed-ghat': '⌁',
  parking: 'P',
  station: '🚉',
  'bus-stop': '🚌',
  'first-aid': '✚',
  police: '★',
};

const facilityColors: Record<ParisarMapCategory, string> = {
  ghat: '#b66a42',
  'proposed-ghat': '#8068a8',
  parking: '#397bb4',
  station: '#248b79',
  'bus-stop': '#3b83bc',
  'first-aid': '#d14e50',
  police: '#bc8740',
};

const createFacilityIcon = (category: ParisarMapCategory, selected: boolean) => divIcon({
  className: 'pilgrim-facility-div-icon',
  iconSize: [42, 48],
  iconAnchor: [21, 40],
  html: `<span class="pilgrim-facility-emblem category-${category}${selected ? ' is-selected' : ''}" style="--facility-color:${facilityColors[category]}"><b>${facilitySymbols[category]}</b><i></i></span>`,
});

interface CrowdSenseRealMapProps {
  mapRef: RefObject<LeafletMap | null>;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  focusedPlace: [number, number];
  activeDestinationId: DestinationId | null;
  onSelectDestination: (id: DestinationId | null) => void;
  flow: Record<DestinationId | 'kumbh', number>;
  crowdSummary: CrowdSummary | null;
  ownLocation: CoarseLocation | null;
  isMumbaiFallback: boolean;
  operationsCrowdSignals: Partial<Record<DestinationId, DestinationCrowdSignal>>;
  fitAllPlaces: boolean;
  mapLayers: Record<ParisarMapCategory, boolean>;
  showFacilityMarkers: boolean;
  selectedFacilityId: string | null;
  selectedMapPointId: string | null;
  onSelectFacility: (id: string) => void;
  onSelectMapPoint: (id: string) => void;
}

function MapViewport({
  mapRef,
  onZoomChange,
  focusedPlace,
  ownLocation,
  fitAllPlaces,
}: Pick<CrowdSenseRealMapProps, 'mapRef' | 'onZoomChange' | 'focusedPlace' | 'ownLocation' | 'fitAllPlaces'>) {
  const map = useMapEvents({
    zoomend: (event) => onZoomChange(event.target.getZoom()),
  });
  const lastFocusedPlace = useRef(focusedPlace);

  useEffect(() => {
    mapRef.current = map;
    onZoomChange(map.getZoom());
    return () => { mapRef.current = null; };
  }, [map, mapRef, onZoomChange]);

  useEffect(() => {
    if (lastFocusedPlace.current[0] === focusedPlace[0] && lastFocusedPlace.current[1] === focusedPlace[1]) return;
    lastFocusedPlace.current = focusedPlace;
    map.flyTo(focusedPlace, Math.max(map.getZoom(), 11), { duration: 0.7 });
  }, [focusedPlace[0], focusedPlace[1], map]);

  useEffect(() => {
    if (!fitAllPlaces) return;
    const places: [number, number][] = [
      [regionalLandmarks.kumbh.latitude, regionalLandmarks.kumbh.longitude],
      ...destinations.map((destination) => {
        const landmark = regionalLandmarks[destination.id];
        return [landmark.latitude, landmark.longitude] as [number, number];
      }),
    ];
    if (ownLocation) places.push([ownLocation.latitude, ownLocation.longitude]);
    map.flyToBounds(places, { paddingTopLeft: [36, 54], paddingBottomRight: [36, 52], maxZoom: 9, duration: 1.35 });
  }, [fitAllPlaces, map, ownLocation?.latitude, ownLocation?.longitude]);

  return null;
}

export default function CrowdSenseRealMap({
  mapRef,
  zoom,
  onZoomChange,
  focusedPlace,
  activeDestinationId,
  onSelectDestination,
  flow,
  crowdSummary,
  ownLocation,
  isMumbaiFallback,
  operationsCrowdSignals,
  fitAllPlaces,
  mapLayers,
  showFacilityMarkers,
  selectedFacilityId,
  selectedMapPointId,
  onSelectFacility,
  onSelectMapPoint,
}: CrowdSenseRealMapProps) {
  const { t } = useLanguage();
  const kumbh = regionalLandmarks.kumbh;

  return (
    <MapContainer
      className="pilgrim-real-map"
      center={[20.08, 73.94]}
      zoom={9}
      minZoom={3}
      maxZoom={18}
      zoomSnap={0.5}
      scrollWheelZoom
      zoomControl={false}
      preferCanvas
    >
      <MapViewport mapRef={mapRef} onZoomChange={onZoomChange} focusedPlace={focusedPlace} ownLocation={ownLocation} fitAllPlaces={fitAllPlaces} />
      <div className="pilgrim-map-data-note">{t('Planning map · markers may be illustrative')}</div>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>'
      />

      <Circle
        center={[kumbh.latitude, kumbh.longitude]}
        radius={350}
        pathOptions={{ color: '#df7b42', weight: 1.5, dashArray: '5 5', fillColor: '#ed985c', fillOpacity: 0.14 }}
      >
        <Tooltip>Illustrative demo crowd area · not live GPS</Tooltip>
      </Circle>
      {zoom >= 13 && demoCrowdOffsets.map(([xOffset, yOffset], index) => (
        <CircleMarker
          key={`demo-${index}`}
          center={[kumbh.latitude + yOffset * 0.00011, kumbh.longitude + xOffset * 0.00014]}
          radius={3.5}
          pathOptions={{ color: '#fff', weight: 1, fillColor: '#e3834a', fillOpacity: 0.88 }}
        >
          <Tooltip>Illustrative demo signal · not a live visitor</Tooltip>
        </CircleMarker>
      ))}

      {crowdSummary?.cells.map((cell) => {
        const crowded = crowdLevel(cell.participants);
        const tone = crowded === 'Crowded' ? '#dc4f48' : crowded === 'Busy' ? '#e58b42' : '#e1b744';
        return (
          <Circle
            key={`${cell.latitude}:${cell.longitude}`}
            center={[cell.latitude, cell.longitude]}
            radius={350}
            pathOptions={{ color: tone, weight: 2, fillColor: tone, fillOpacity: 0.22 }}
          >
            <Tooltip sticky>{crowded} · {cell.participants} opted-in sessions · approx. 500 m area</Tooltip>
          </Circle>
        );
      })}

      {ownLocation && destinations.map((destination) => {
        const location = regionalLandmarks[destination.id];
        const signal = operationsCrowdSignals[destination.id];
        const loadPercent = signal?.thresholdLoadPercent ?? flow[destination.id];
        const heatColor = loadPercent >= 75 ? '#d94d50' : loadPercent >= 55 ? '#e38b42' : loadPercent >= 35 ? '#d7b64d' : '#4a9b87';
        const signalLabel = signal
          ? `${signal.count} manual count${signal.count === 1 ? '' : 's'} · ${signal.thresholdLoadPercent === null ? 'warning threshold not set' : `${signal.thresholdLoadPercent}% of warning threshold`} · ${new Date(signal.reportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
          : `Illustrative demo index ${flow[destination.id]}/100 · awaiting Operations report`;
        return (
          <Circle
            key={`density-${destination.id}`}
            center={[location.latitude, location.longitude]}
            radius={360 + Math.min(loadPercent, 100) * 3.8}
            pathOptions={{ color: heatColor, weight: signal ? 2.5 : 1.5, dashArray: signal ? undefined : '5 7', fillColor: heatColor, fillOpacity: signal ? 0.13 : 0.075, className: `pilgrim-density-zone ${signal ? 'is-operator-signal' : 'is-demo-signal'} pilgrim-density-zone-${destination.id}` }}
          >
            <Tooltip sticky>{destination.shortName} · {signalLabel} · visual area is illustrative, not a verified boundary</Tooltip>
          </Circle>
        );
      })}

      {ownLocation && destinations.map((destination) => {
        const location = regionalLandmarks[destination.id];
        const lineColor = destination.id === 'trimbakeshwar' ? '#167f79' : destination.id === 'saptashrungi' ? '#d87c44' : '#596fc2';
        return (
          <Polyline
            key={`route-${destination.id}`}
            positions={[[ownLocation.latitude, ownLocation.longitude], [location.latitude, location.longitude]]}
            pathOptions={{ color: lineColor, weight: 3, opacity: 0.82, dashArray: '9 9', className: `pilgrim-route-line pilgrim-route-line-${destination.id}` }}
          >
            <Tooltip sticky>{destination.shortName} route preview · straight-line connector, not road directions</Tooltip>
          </Polyline>
        );
      })}

      {ownLocation && (
        <Marker
          position={[ownLocation.latitude, ownLocation.longitude]}
          icon={mascotLocationIcon}
          title="Your approximate location"
          keyboard={false}
        >
          <Tooltip>{isMumbaiFallback ? 'Mumbai demo starting point · not your detected location' : 'Your approximate location · rounded to about 500 m'}</Tooltip>
        </Marker>
      )}

      <CircleMarker
        center={[kumbh.latitude, kumbh.longitude]}
        radius={activeDestinationId === null ? 9 : 7}
        pathOptions={{ color: '#fff', weight: 3, fillColor: '#147f78', fillOpacity: 1, className: 'pilgrim-temple-marker pilgrim-temple-marker-kumbh' }}
        eventHandlers={{ click: () => onSelectDestination(null) }}
      >
        <Tooltip direction="top" offset={[0, -7]} permanent={zoom >= 11}>
          Nashik Kumbh · {flow.kumbh}/100
        </Tooltip>
        <Popup><strong>Nashik Kumbh Mela</strong><br />Event zone · crowd layer may include demo data</Popup>
      </CircleMarker>

      {destinations.map((destination) => {
        const location = regionalLandmarks[destination.id];
        const signal = operationsCrowdSignals[destination.id];
        const crowdBadge = signal
          ? signal.thresholdLoadPercent === null ? `${signal.count} people` : `${signal.thresholdLoadPercent}%`
          : `demo ${flow[destination.id]}%`;
        return (
          <CircleMarker
            key={destination.id}
            center={[location.latitude, location.longitude]}
            radius={activeDestinationId === destination.id ? 8 : 6}
            pathOptions={{ color: '#fff', weight: 3, fillColor: activeDestinationId === destination.id ? '#147f78' : '#e27b4e', fillOpacity: 1, className: `pilgrim-temple-marker pilgrim-temple-marker-${destination.id}` }}
            eventHandlers={{ click: () => onSelectDestination(destination.id) }}
          >
            <Tooltip direction="top" offset={[0, -7]} permanent={fitAllPlaces || zoom >= 11}>
              {`${destination.shortName} · ${crowdBadge}`}
            </Tooltip>
            <Popup><strong>{destination.name}</strong><br />{destination.distance}<br />{operationsCrowdSignals[destination.id] ? `Operations manual report: ${operationsCrowdSignals[destination.id]?.count} people${operationsCrowdSignals[destination.id]?.thresholdLoadPercent !== null ? ` · ${operationsCrowdSignals[destination.id]?.thresholdLoadPercent}% of warning threshold` : ' · no warning threshold set'}` : `Illustrative demo flow index ${flow[destination.id]}/100 · awaiting Operations report`}<br /><small>{destination.id === 'shirdi' ? 'Regional context only; not a gate pin' : 'Tap Open map directions for road routing'}</small></Popup>
          </CircleMarker>
        );
      })}

      {showFacilityMarkers && parisarMapPoints.filter((point) => mapLayers[point.category]).map((point) => (
        <Marker
          key={point.id}
          position={[point.latitude, point.longitude]}
          icon={createFacilityIcon(point.category, selectedMapPointId === point.id || selectedFacilityId === point.id)}
          title={point.name}
          keyboard={false}
          eventHandlers={{ click: () => point.category === 'first-aid' ? onSelectFacility(point.id) : onSelectMapPoint(point.id) }}
        >
          <Tooltip direction="top">{point.name}</Tooltip>
          <Popup><strong>{point.name}</strong><br />{point.detail}<br /><small>Planning reference only · follow current onsite directions</small></Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
