import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AccommodationListing } from '../types/accommodation';
import { USIUA_COORDINATES, formatKES } from '../utils/distance';
import { Building2, Navigation, Layers, Compass, ExternalLink } from 'lucide-react';

interface LeafletMapViewProps {
  listings: AccommodationListing[];
  onSelectListing: (listing: AccommodationListing) => void;
  selectedRadiusKm: number | null;
  onSelectRadius: (radius: number | null) => void;
}

export const LeafletMapView: React.FC<LeafletMapViewProps> = ({
  listings,
  onSelectListing,
  selectedRadiusKm,
  onSelectRadius,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const [activeProperty, setActiveProperty] = useState<AccommodationListing | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Center on USIU-A Campus
    const map = L.map(mapContainerRef.current, {
      center: [USIUA_COORDINATES.lat, USIUA_COORDINATES.lng],
      zoom: 15,
      zoomControl: true,
    });

    // Add OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | USIU-A Off-Campus Housing',
      maxZoom: 19,
    }).addTo(map);

    // USIU-A Campus Reference Icon
    const campusIcon = L.divIcon({
      className: 'custom-campus-icon',
      html: `
        <div style="background-color: #92400e; color: white; padding: 6px 10px; border-radius: 9999px; font-weight: bold; font-size: 11px; display: flex; align-items: center; gap: 5px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 2px solid white; white-space: nowrap;">
          <span style="display:inline-block; width:8px; height:8px; border-radius:9999px; background-color:#34d399;"></span>
          🎓 USIU-A Campus
        </div>
      `,
      iconSize: [140, 32],
      iconAnchor: [70, 16],
    });

    // Add USIU-A Campus Marker
    const campusMarker = L.marker([USIUA_COORDINATES.lat, USIUA_COORDINATES.lng], {
      icon: campusIcon,
      zIndexOffset: 1000,
    }).addTo(map);

    campusMarker.bindPopup(`
      <div style="padding: 4px; font-family: system-ui, sans-serif;">
        <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: bold; color: #78350f;">🎓 USIU-Africa Main Campus</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">${USIUA_COORDINATES.address}</p>
        <p style="margin: 4px 0 0 0; font-size: 10px; color: #0284c7; font-weight: 600;">Reference point for all accommodation distances.</p>
      </div>
    `);

    // Layer group for property markers
    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update markers when listings change
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    listings.forEach((listing) => {
      const isHostel = listing.accommodationCategory === 'student_hostel';
      const bgColor = isHostel ? '#b45309' : '#0284c7'; // Amber for hostels, Sky for private apartments
      const priceText = listing.monthlyPrice.toLocaleString();

      const propertyIcon = L.divIcon({
        className: 'custom-property-marker',
        html: `
          <div style="background-color: ${bgColor}; color: white; padding: 4px 8px; border-radius: 8px; font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 4px; box-shadow: 0 3px 10px rgba(0,0,0,0.25); border: 2px solid white; cursor: pointer; white-space: nowrap; transform: translate(-50%, -100%);">
            <span>From ${priceText}</span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([listing.latitude, listing.longitude], {
        icon: propertyIcon,
      });

      // Marker click popup
      const popupContent = document.createElement('div');
      popupContent.style.padding = '4px';
      popupContent.style.fontFamily = 'system-ui, sans-serif';
      popupContent.style.maxWidth = '240px';

      popupContent.innerHTML = `
        <div style="border-radius: 8px; overflow: hidden; margin-bottom: 6px; aspect-ratio: 16/9; background: #f1f5f9;">
          <img src="${listing.images[0]}" alt="${listing.propertyName}" style="width: 100%; height: 100%; object-fit: cover;" />
        </div>
        <div style="font-size: 10px; font-weight: 700; color: ${bgColor}; text-transform: uppercase; margin-bottom: 2px;">
          ${listing.neighbourhood} • ${listing.distanceFromUSIUA} km from USIU-A
        </div>
        <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: bold; color: #0f172a; line-height: 1.2;">
          ${listing.propertyName}
        </h4>
        <div style="display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; font-size: 12px;">
          <span style="font-weight: 800; color: #0f172a;">From ${listing.monthlyPrice.toLocaleString()} <small style="font-size: 10px; font-weight: normal; color: #64748b;">/ mo</small></span>
          <span style="font-size: 10px; color: #166534; font-weight: 600;">🚶 ${listing.walkingTimeMin}m walk</span>
        </div>
        <button id="btn-view-${listing.listingId}" style="width: 100%; background: #0f172a; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 4px;">
          View Full Details
        </button>
      `;

      marker.bindPopup(popupContent);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-view-${listing.listingId}`);
        if (btn) {
          btn.onclick = () => onSelectListing(listing);
        }
      });

      marker.addTo(markersLayer);
    });
  }, [listings, onSelectListing]);

  // Update radius circle
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
      radiusCircleRef.current = null;
    }

    if (selectedRadiusKm) {
      const circle = L.circle([USIUA_COORDINATES.lat, USIUA_COORDINATES.lng], {
        radius: selectedRadiusKm * 1000, // convert km to meters
        color: '#b45309',
        fillColor: '#f59e0b',
        fillOpacity: 0.1,
        weight: 2,
        dashArray: '6, 6',
      }).addTo(map);

      radiusCircleRef.current = circle;
      map.fitBounds(circle.getBounds(), { padding: [20, 20] });
    }
  }, [selectedRadiusKm]);

  const handleResetToCampus = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([USIUA_COORDINATES.lat, USIUA_COORDINATES.lng], 15);
    }
  };

  return (
    <div className="relative w-full h-[620px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 mb-8">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-md border border-slate-200">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 pr-2 border-r border-slate-200">
          <Compass className="w-4 h-4 text-amber-700" />
          <span>Radius from USIU-A:</span>
        </div>

        {[1, 2, 3, 5].map((km) => (
          <button
            key={km}
            onClick={() => onSelectRadius(selectedRadiusKm === km ? null : km)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
              selectedRadiusKm === km
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            {km} km
          </button>
        ))}

        {selectedRadiusKm && (
          <button
            onClick={() => onSelectRadius(null)}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 underline ml-1"
          >
            Reset
          </button>
        )}
      </div>

      {/* Recenter Campus Button */}
      <button
        onClick={handleResetToCampus}
        className="absolute bottom-6 right-4 z-10 flex items-center gap-1.5 bg-white/95 hover:bg-white text-slate-800 font-semibold text-xs px-3 py-2 rounded-xl shadow-md border border-slate-200 transition-all hover:scale-105"
      >
        <Navigation className="w-3.5 h-3.5 text-amber-700" />
        Center on USIU-A
      </button>

      {/* Map Legend */}
      <div className="absolute bottom-6 left-4 z-10 bg-white/95 backdrop-blur-md p-2.5 rounded-xl shadow-md border border-slate-200 text-xs flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-700 border border-white"></span>
          <span className="font-medium text-slate-700">Student Hostels</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-sky-600 border border-white"></span>
          <span className="font-medium text-slate-700">Private Apartments</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 border border-white"></span>
          <span className="font-bold text-amber-900">USIU-A Reference</span>
        </div>
      </div>
    </div>
  );
};
