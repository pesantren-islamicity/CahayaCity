import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { CivicReport, TrafficCorridorPrediction } from '../types';

interface InteractiveMapProps {
  reports: CivicReport[];
  corridors?: TrafficCorridorPrediction[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickLocation?: (lat: number, lng: number) => void;
  onSelectReport?: (report: CivicReport) => void;
}

function getMarkerColor(status: CivicReport['status']): string {
  if (status === 'Darurat') return '#DC2626';
  if (status === 'Diproses') return '#0070C0';
  if (status === 'Selesai') return '#16A34A';
  return '#D97706';
}

function getCorridorColor(level: TrafficCorridorPrediction['level']): string {
  if (level === 'MACET') return '#DC2626';
  if (level === 'PADAT') return '#F59E0B';
  return '#16A34A';
}

export function InteractiveMap({
  reports,
  corridors = [],
  center = [-6.215, 106.845],
  zoom = 11,
  heightClass = 'h-[420px]',
  pickerMode = false,
  pickedCoords = null,
  onPickLocation,
  onSelectReport,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    if (pickerMode) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onPickLocation?.(e.latlng.lat, e.latlng.lng);
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      pickerMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    if (pickedCoords && pickerMode) {
      if (pickerMarkerRef.current) {
        pickerMarkerRef.current.setLatLng([pickedCoords.lat, pickedCoords.lng]);
      } else {
        pickerMarkerRef.current = L.circleMarker([pickedCoords.lat, pickedCoords.lng], {
          radius: 10,
          color: '#004F8C',
          weight: 3,
          fillColor: '#FFD400',
          fillOpacity: 1,
        }).addTo(mapRef.current);
      }
      mapRef.current.setView([pickedCoords.lat, pickedCoords.lng], Math.max(mapRef.current.getZoom(), 13));
    }
  }, [pickedCoords, pickerMode]);

  useEffect(() => {
    if (!mapRef.current || pickerMode) return;
    mapRef.current.flyTo(center, zoom, { duration: 0.7 });
  }, [center[0], center[1], zoom, pickerMode]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    corridors.forEach((c) => {
      const color = getCorridorColor(c.level);
      const circle = L.circle([c.lat, c.lng], {
        color,
        fillColor: color,
        fillOpacity: 0.22,
        weight: 2,
        radius: 600 + c.congestionIndex * 8,
      });

      const el = document.createElement('div');
      el.style.minWidth = '190px';
      el.style.fontFamily = "'Plus Jakarta Sans', sans-serif";

      const badge = document.createElement('div');
      badge.style.fontSize = '11px';
      badge.style.fontWeight = '700';
      badge.style.color = color;
      badge.textContent = `${c.level} · Indeks ${c.congestionIndex}/100`;

      const name = document.createElement('div');
      name.style.fontSize = '13px';
      name.style.fontWeight = '700';
      name.style.color = '#0f172a';
      name.style.margin = '2px 0';
      name.textContent = c.name;

      const stats = document.createElement('div');
      stats.style.fontSize = '12px';
      stats.style.color = '#475569';
      stats.textContent = `Kecepatan ~${c.avgSpeedKmh} km/j · Tunda ${c.estimatedDelayMin} mnt`;

      const advice = document.createElement('div');
      advice.style.fontSize = '11px';
      advice.style.color = '#334155';
      advice.style.marginTop = '4px';
      advice.textContent = c.rerouteAdvice;

      el.appendChild(badge);
      el.appendChild(name);
      el.appendChild(stats);
      el.appendChild(advice);

      circle.bindPopup(el);
      circle.addTo(group);
    });

    reports.forEach((report) => {
      const color = getMarkerColor(report.status);
      const marker = L.circleMarker([report.lat, report.lng], {
        radius: report.status === 'Darurat' ? 10 : 8,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: color,
        fillOpacity: 0.95,
      });

      const wrapper = document.createElement('div');
      wrapper.style.minWidth = '200px';
      wrapper.style.fontFamily = "'Plus Jakarta Sans', sans-serif";

      const meta = document.createElement('div');
      meta.style.fontSize = '11px';
      meta.style.fontWeight = '700';
      meta.style.color = color;
      meta.textContent = `${report.status} · ${report.ticketCode}`;

      const title = document.createElement('div');
      title.style.fontSize = '13px';
      title.style.fontWeight = '700';
      title.style.color = '#0f172a';
      title.style.margin = '2px 0';
      title.textContent = report.title;

      const loc = document.createElement('div');
      loc.style.fontSize = '11px';
      loc.style.color = '#475569';
      loc.textContent = `${report.district} · ${report.assignedUnit}`;

      wrapper.appendChild(meta);
      wrapper.appendChild(title);
      wrapper.appendChild(loc);

      if (onSelectReport) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Lihat Detail Laporan';
        btn.style.marginTop = '8px';
        btn.style.padding = '5px 10px';
        btn.style.borderRadius = '8px';
        btn.style.background = '#0070C0';
        btn.style.color = '#FFFFFF';
        btn.style.fontSize = '11px';
        btn.style.fontWeight = '700';
        btn.style.border = 'none';
        btn.style.cursor = 'pointer';
        btn.onclick = () => onSelectReport(report);
        wrapper.appendChild(btn);
      }

      marker.bindPopup(wrapper);
      marker.addTo(group);
    });
  }, [reports, corridors, onSelectReport]);

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden bg-slate-200`}>
      <div ref={containerRef} className="w-full h-full" />
      {pickerMode && (
        <div className="pointer-events-none absolute top-3 left-3 z-[400] bg-[#0070C0]/95 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow">
          Klik peta untuk menentukan titik GPS laporan
        </div>
      )}
    </div>
  );
}
