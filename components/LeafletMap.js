"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { getMapCoordinates } from '@/lib/mapCoordinates';

export default function LeafletMap({ address, latitude, longitude, mapLink, fallbackImage, className = '' }) {
  const mapElementRef = useRef(null);
  const [mapErrorState, setMapErrorState] = useState(null);
  const coordinates = useMemo(
    () => getMapCoordinates({ latitude, longitude, mapLink }),
    [latitude, longitude, mapLink]
  );
  const mapLatitude = coordinates?.latitude;
  const mapLongitude = coordinates?.longitude;
  const coordinateKey = coordinates ? `${coordinates.latitude},${coordinates.longitude}` : '';
  const mapError = mapErrorState?.coordinateKey === coordinateKey && mapErrorState.hasError;

  useEffect(() => {
    if (mapLatitude == null || mapLongitude == null || !mapElementRef.current) return undefined;

    let map;
    let cancelled = false;

    import('leaflet')
      .then(({ default: L }) => {
        if (cancelled || !mapElementRef.current) return;

        map = L.map(mapElementRef.current, { scrollWheelZoom: false })
          .setView([mapLatitude, mapLongitude], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        const marker = L.circleMarker([mapLatitude, mapLongitude], {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: '#059669',
          fillOpacity: 1,
        }).addTo(map);

        if (address) marker.bindPopup(document.createTextNode(address));
        map.whenReady(() => map.invalidateSize());
      })
      .catch(error => {
        console.error('Gagal memuat peta Leaflet:', error);
        if (!cancelled) setMapErrorState({ coordinateKey, hasError: true });
      });

    return () => {
      cancelled = true;
      if (map) map.remove();
    };
  }, [mapLatitude, mapLongitude, coordinateKey, address]);

  if (!coordinates) {
    return (
      <div className={`relative flex flex-col items-center justify-center gap-3 overflow-hidden bg-slate-100 p-6 text-center dark:bg-slate-800 ${className}`}>
        {fallbackImage && <img src={fallbackImage} alt="Pratinjau peta lokasi" className="absolute inset-0 h-full w-full object-cover" />}
        <div className={`relative z-10 flex flex-col items-center gap-3 ${fallbackImage ? 'rounded-xl bg-slate-950/70 p-4 text-white' : ''}`}>
          <p className={`text-sm font-semibold ${fallbackImage ? '' : 'text-slate-600 dark:text-slate-300'}`}>
            {address || 'Koordinat lokasi belum tersedia.'}
          </p>
          {mapLink && (
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              Buka di Google Maps
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mapElementRef}
      className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${className}`}
      role="application"
      aria-label={`Peta lokasi ${address || 'Mahatma Academy'}`}
    >
      {mapError && (
        <div role="alert" className="absolute inset-0 z-[1000] flex flex-col items-center justify-center gap-3 bg-slate-100 p-6 text-center dark:bg-slate-800">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Peta gagal dimuat.</p>
          {mapLink && (
            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-emerald-700 underline dark:text-emerald-400">
              Buka di Google Maps
            </a>
          )}
        </div>
      )}
    </div>
  );
}
