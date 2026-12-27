import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import type { Category, Destination, LocalProduct } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { buildProductGoogleMapsUrl } from '@/services/cmsStorage';

interface AngatMapProps {
  destinations: Destination[];
  products?: LocalProduct[];
  categories: Category[];
  selectedSlug?: string;
  selectedProductSlug?: string;
  onSelectDestination?: (slug: string) => void;
  onSelectProduct?: (slug: string) => void;
  onMapCoordinatePick?: (coords: { lat: number; lng: number }) => void;
  pickerCoords?: { lat: number; lng: number } | null;
  pickerMode?: boolean;
  heightClass?: string;
  interactiveScrollWheel?: boolean;
}

function createPinIcon(hexColor: string, isSelected: boolean) {
  const size = isSelected ? 42 : 34;
  const ring = isSelected
    ? `<circle cx="20" cy="17" r="14" fill="none" stroke="#F5C431" stroke-width="2.5"/>`
    : '';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 48" width="${size}" height="${Math.round(
      size * 1.2
    )}">
      <defs>
        <filter id="pinShadow" x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#040D24" flood-opacity="0.4"/>
        </filter>
      </defs>
      <g filter="url(#pinShadow)">
        <path d="M20 2C11.16 2 4 9.16 4 18c0 11.25 16 27 16 27s16-15.75 16-27c0-8.84-7.16-16-16-16z" fill="${hexColor}" stroke="#FFFFFF" stroke-width="2.2"/>
        ${ring}
        <circle cx="20" cy="17.5" r="5.5" fill="#FCE08B"/>
      </g>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'angat-map-pin',
    iconSize: [size, Math.round(size * 1.2)],
    iconAnchor: [size / 2, Math.round(size * 1.15)],
    popupAnchor: [0, -Math.round(size * 1.05)],
  });
}

export function AngatMap({
  destinations,
  products = [],
  categories,
  selectedSlug,
  selectedProductSlug,
  onSelectDestination,
  onSelectProduct,
  onMapCoordinatePick,
  pickerCoords,
  pickerMode = false,
  heightClass = 'h-[480px]',
  interactiveScrollWheel = false,
}: AngatMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());
  const pickMarkerRef = useRef<L.CircleMarker | null>(null);
  const onPickRef = useRef(onMapCoordinatePick);
  onPickRef.current = onMapCoordinatePick;

  const navigate = useNavigate();
  const { localize, t } = useLanguage();

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [14.928, 121.022],
      zoom: 13,
      scrollWheelZoom: interactiveScrollWheel,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!onPickRef.current) return;
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      onPickRef.current({ lat, lng });

      if (pickMarkerRef.current) {
        pickMarkerRef.current.setLatLng(e.latlng);
      } else {
        pickMarkerRef.current = L.circleMarker(e.latlng, {
          radius: 8,
          color: '#040D24',
          weight: 2.5,
          fillColor: '#F5C431',
          fillOpacity: 1,
        }).addTo(map);
      }
    });

    const container = containerRef.current;
    const handlePopupClick = (ev: MouseEvent) => {
      const targetDest = (ev.target as HTMLElement)?.closest<HTMLElement>('[data-dest-slug]');
      if (targetDest) {
        ev.preventDefault();
        const slug = targetDest.getAttribute('data-dest-slug');
        if (slug) navigate(`/destinations/${slug}`);
        return;
      }
      const targetProd = (ev.target as HTMLElement)?.closest<HTMLElement>('[data-product-slug]');
      if (targetProd) {
        ev.preventDefault();
        const slug = targetProd.getAttribute('data-product-slug');
        if (slug) navigate(`/products/${slug}`);
      }
    };
    container.addEventListener('click', handlePopupClick);

    return () => {
      container.removeEventListener('click', handlePopupClick);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      pickMarkerRef.current = null;
      markerMapRef.current.clear();
    };
  }, [interactiveScrollWheel, navigate]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!pickerMode) {
      if (pickMarkerRef.current) {
        pickMarkerRef.current.remove();
        pickMarkerRef.current = null;
      }
      return;
    }
    if (
      pickerCoords &&
      Number.isFinite(pickerCoords.lat) &&
      Number.isFinite(pickerCoords.lng)
    ) {
      const latlng: L.LatLngTuple = [pickerCoords.lat, pickerCoords.lng];
      if (pickMarkerRef.current) {
        pickMarkerRef.current.setLatLng(latlng);
      } else {
        pickMarkerRef.current = L.circleMarker(latlng, {
          radius: 8,
          color: '#040D24',
          weight: 2.5,
          fillColor: '#F5C431',
          fillOpacity: 1,
        }).addTo(map);
      }
      map.setView(latlng, Math.max(map.getZoom(), 14), { animate: false });
    }
  }, [pickerMode, pickerCoords]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    const catBySlug = new Map(categories.map((c) => [c.slug, c]));
    const bounds: L.LatLngTuple[] = [];

    destinations.forEach((dest) => {
      const cat = catBySlug.get(dest.categorySlug);
      const pinColor = cat?.pinHex ?? '#081840';
      const isSelected = dest.slug === selectedSlug;

      const marker = L.marker([dest.coordinates.lat, dest.coordinates.lng], {
        icon: createPinIcon(pinColor, isSelected),
        title: localize(dest.name),
        zIndexOffset: isSelected ? 1000 : 0,
      });

      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        dest.googleMapsQuery
      )}`;

      const popupHtml = `
        <div style="background:#ffffff;color:#0D1627;">
          <div style="position:relative;height:130px;overflow:hidden;background:#081840;">
            <img src="${dest.heroImage}" alt="${localize(dest.name).replace(/"/g, '&quot;')}"
              style="width:100%;height:100%;object-fit:cover;display:block;" />
            <span style="position:absolute;top:10px;left:10px;background:${pinColor};color:#fff;font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:0.04em;">
              ${cat ? localize(cat.shortName) : ''}
            </span>
          </div>
          <div style="padding:12px 14px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#5A667D;font-weight:600;margin-bottom:2px;">
              <span>${dest.barangay}</span>
              <span style="font-family:monospace;font-size:10px;color:#8A94A6;">${dest.coordinates.lat.toFixed(4)}, ${dest.coordinates.lng.toFixed(4)}</span>
            </div>
            <div style="font-family:'Fraunces',Georgia,serif;font-size:15px;font-weight:600;color:#081840;line-height:1.25;margin-bottom:6px;">
              ${localize(dest.name)}
            </div>
            <p style="font-size:12px;color:#2D3B55;line-height:1.45;margin:0 0 11px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
              ${localize(dest.brochureDescription)}
            </p>
            <div style="display:flex;gap:6px;">
              <a href="/destinations/${dest.slug}" data-dest-slug="${dest.slug}"
                style="flex:1;text-align:center;background:#081840;color:#ffffff;text-decoration:none;font-size:11px;font-weight:700;padding:7px 10px;border-radius:10px;">
                ${t.destination.viewDetails}
              </a>
              <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer"
                style="text-align:center;background:#F3EFE6;color:#081840;text-decoration:none;font-size:11px;font-weight:700;padding:7px 10px;border-radius:10px;border:1px solid #E5DFD3;">
                Maps ↗
              </a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 280,
        autoPan: true,
        autoPanPaddingTopLeft: L.point(24, 72),
        autoPanPaddingBottomRight: L.point(24, 28),
      });
      marker.on('click', () => {
        onSelectDestination?.(dest.slug);
      });

      marker.addTo(layer);
      markerMapRef.current.set(dest.slug, marker);
      bounds.push([dest.coordinates.lat, dest.coordinates.lng]);
    });

    // Plot Local Products & Pasalubong with valid coordinates
    products.forEach((prod) => {
      if (
        !prod.coordinates ||
        !Number.isFinite(prod.coordinates.lat) ||
        !Number.isFinite(prod.coordinates.lng)
      ) {
        return;
      }
      const isSelected = prod.slug === selectedProductSlug;
      const pinColor = '#0F6B4A';
      const marker = L.marker([prod.coordinates.lat, prod.coordinates.lng], {
        icon: createPinIcon(pinColor, isSelected),
        title: localize(prod.name),
        zIndexOffset: isSelected ? 1100 : 10,
      });

      const mapsUrl = buildProductGoogleMapsUrl(prod);
      const popupHtml = `
        <div style="background:#ffffff;color:#0D1627;">
          <div style="position:relative;height:125px;overflow:hidden;background:#081840;">
            <img src="${prod.imageUrl}" alt="${localize(prod.name).replace(/"/g, '&quot;')}"
              style="width:100%;height:100%;object-fit:cover;display:block;" />
            <span style="position:absolute;top:10px;left:10px;background:${pinColor};color:#fff;font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:0.04em;">
              Pasalubong · ${prod.priceRange}
            </span>
          </div>
          <div style="padding:12px 14px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#5A667D;font-weight:600;margin-bottom:2px;">
              <span>${prod.barangay}</span>
              <span style="font-family:monospace;font-size:10px;color:#8A94A6;">${prod.coordinates.lat.toFixed(4)}, ${prod.coordinates.lng.toFixed(4)}</span>
            </div>
            <div style="font-family:'Fraunces',Georgia,serif;font-size:15px;font-weight:600;color:#081840;line-height:1.25;margin-bottom:4px;">
              ${localize(prod.name)}
            </div>
            <p style="font-size:11px;color:#5A667D;font-weight:600;margin:0 0 10px;">
              ${prod.sellerName}
            </p>
            <div style="display:flex;gap:6px;">
              <a href="/products/${prod.slug}" data-product-slug="${prod.slug}"
                style="flex:1;text-align:center;background:#0F6B4A;color:#ffffff;text-decoration:none;font-size:11px;font-weight:700;padding:7px 10px;border-radius:10px;">
                View Product
              </a>
              <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer"
                style="text-align:center;background:#F3EFE6;color:#081840;text-decoration:none;font-size:11px;font-weight:700;padding:7px 10px;border-radius:10px;border:1px solid #E5DFD3;">
                Maps ↗
              </a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 280,
        autoPan: true,
        autoPanPaddingTopLeft: L.point(24, 72),
        autoPanPaddingBottomRight: L.point(24, 28),
      });
      marker.on('click', () => {
        onSelectProduct?.(prod.slug);
      });

      marker.addTo(layer);
      markerMapRef.current.set(`prod:${prod.slug}`, marker);
      bounds.push([prod.coordinates.lat, prod.coordinates.lng]);
    });

    if (selectedProductSlug && markerMapRef.current.has(`prod:${selectedProductSlug}`)) {
      const targetMarker = markerMapRef.current.get(`prod:${selectedProductSlug}`)!;
      map.setView(targetMarker.getLatLng(), Math.max(map.getZoom(), 16), { animate: false });
      targetMarker.openPopup();
    } else if (selectedSlug && markerMapRef.current.has(selectedSlug)) {
      const targetMarker = markerMapRef.current.get(selectedSlug)!;
      const latLng = targetMarker.getLatLng();
      // Zoom cleanly without conflicting with popup autoPan animation so tiles paint immediately
      map.setView(latLng, Math.max(map.getZoom(), 16), { animate: false });
      targetMarker.openPopup();
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 16, { animate: false });
    } else if (bounds.length > 1 && !pickerMode) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 14, animate: false });
    }
  }, [
    destinations,
    products,
    categories,
    selectedSlug,
    selectedProductSlug,
    pickerMode,
    localize,
    onSelectDestination,
    onSelectProduct,
    t.destination.viewDetails,
  ]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} ${
        pickerMode ? 'cursor-crosshair ring-2 ring-[#F5C431]' : ''
      } rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5DFD3] shadow-md bg-[#E9EEF5]`}
    />
  );
}
