import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreglWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { Province } from '../types/domain';
import { getBounds } from '../utils/geo';
import { AlertTriangle } from 'lucide-react';

// Explicitly register worker URL for MapLibre GL to avoid "Worker failed to load"
try {
  if (typeof (maplibregl as any).setWorkerUrl === 'function') {
    (maplibregl as any).setWorkerUrl(maplibreglWorkerUrl);
  }
} catch (e) {
  console.warn('MapLibre workerUrl initialization warning:', e);
}

export interface MapComponentProps {
  provinces: Province[];
  activeRouteCoords: [number, number][] | null;
  originProvince: Province | null;
  destProvince: Province | null;
  onSelectProvince?: (province: Province) => void;
  className?: string;
}

export const MapComponent: React.FC<MapComponentProps> = ({
  provinces,
  activeRouteCoords,
  originProvince: _originProvince,
  destProvince: _destProvince,
  onSelectProvince,
  className = 'w-full h-full'
}) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    try {
      const map = new maplibregl.Map({
        container: mapContainer.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors'
            }
          },
          layers: [
            {
              id: 'osm-base',
              type: 'raster',
              source: 'osm'
            }
          ]
        },
        center: [17.87, -12.35],
        zoom: 5.4,
        maxBounds: [
          [10.5, -18.6],
          [24.8, -4.2]
        ]
      });

      map.on('error', (e) => {
        if (e?.error?.message && !e.error.message.includes('glyph') && !e.error.message.includes('tile')) {
          console.warn('MapLibre notice:', e.error);
        }
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');

      map.on('load', () => {
        map.addSource('provinces', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: provinces.map(p => ({
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: [p.lng, p.lat]
              },
              properties: {
                id: p.id,
                name: p.name,
                code: p.code,
                terminal: p.terminalName || ''
              }
            }))
          }
        });

        map.addLayer({
          id: 'provinces-circles-glow',
          type: 'circle',
          source: 'provinces',
          paint: {
            'circle-radius': 14,
            'circle-color': '#e67e22',
            'circle-opacity': 0.25
          }
        });

        map.addLayer({
          id: 'provinces-circles',
          type: 'circle',
          source: 'provinces',
          paint: {
            'circle-radius': 8,
            'circle-color': '#2563eb',
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#ffffff'
          }
        });

        map.on('mouseenter', 'provinces-circles', (e) => {
          map.getCanvas().style.cursor = 'pointer';
          if (!e.features || !e.features[0]) return;
          const feature = e.features[0];
          const coordinates = (feature.geometry as any).coordinates.slice();
          const { name, code, terminal } = feature.properties as any;

          if (popupRef.current) popupRef.current.remove();
          popupRef.current = new maplibregl.Popup({ closeButton: false, offset: 15, className: 'mubula-map-popup' })
            .setLngLat(coordinates)
            .setHTML(`
              <div style="font-family: inherit; padding: 4px 6px;">
                <strong style="color: #0f172a; font-size: 13px; display: block;">${name} (${code})</strong>
                ${terminal ? `<small style="color: #64748b; font-size: 11px;">${terminal}</small>` : ''}
                <div style="margin-top: 4px; font-size: 10px; color: #e67e22; font-weight: 700;">Clique para definir rota</div>
              </div>
            `)
            .addTo(map);
        });

        map.on('mouseleave', 'provinces-circles', () => {
          map.getCanvas().style.cursor = '';
          if (popupRef.current) {
            popupRef.current.remove();
            popupRef.current = null;
          }
        });

        map.on('click', 'provinces-circles', (e) => {
          if (!e.features || !e.features[0]) return;
          const pId = e.features[0].properties?.id;
          const matched = provinces.find(p => p.id === pId);
          if (matched && onSelectProvince) {
            onSelectProvince(matched);
          }
        });

        map.addSource('route-main', {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: []
            },
            properties: {}
          }
        });

        map.addLayer({
          id: 'route-main-casing',
          type: 'line',
          source: 'route-main',
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': '#9a3412',
            'line-width': 7,
            'line-opacity': 0.7
          }
        });

        map.addLayer({
          id: 'route-main-core',
          type: 'line',
          source: 'route-main',
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': '#f97316',
            'line-width': 4.5,
            'line-opacity': 0.95
          }
        });
      });

      mapRef.current = map;
    } catch (err: any) {
      console.error('Failed to initialize map:', err);
      setInitError(err?.message || 'Erro ao carregar o motor de mapas.');
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const source = map.getSource('provinces') as maplibregl.GeoJSONSource | undefined;
    if (source) {
      source.setData({
        type: 'FeatureCollection',
        features: provinces.map(p => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [p.lng, p.lat]
          },
          properties: {
            id: p.id,
            name: p.name,
            code: p.code,
            terminal: p.terminalName || ''
          }
        }))
      });
    }
  }, [provinces]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const source = map.getSource('route-main') as maplibregl.GeoJSONSource | undefined;
    if (!source) return;

    if (activeRouteCoords && activeRouteCoords.length > 0) {
      source.setData({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: activeRouteCoords
        },
        properties: {}
      });

      const bounds = getBounds(activeRouteCoords);
      map.fitBounds(bounds, {
        padding: { top: 90, bottom: 90, left: 420, right: 60 },
        duration: 1200,
        maxZoom: 9
      });
    } else {
      source.setData({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: []
        },
        properties: {}
      });
    }
  }, [activeRouteCoords]);

  if (initError) {
    return (
      <div className={`relative overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-slate-300 ${className}`}>
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-white mb-2">Visualizador de Mapa em Modo Seguro</h3>
        <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
          {initError}. Pode continuar a utilizar a calculadora de rotas, a comparação de tarifas e o painel de administração normalmente.
        </p>

        <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-3 text-left">
            Terminais e Províncias Ativas:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-left">
            {provinces.map(p => (
              <button
                key={p.id}
                onClick={() => onSelectProvince && onSelectProvince(p)}
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-amber-950/40 hover:border-amber-500 border border-slate-700/60 text-xs font-semibold text-slate-200 flex items-center justify-between transition-colors"
              >
                <span>{p.name}</span>
                <span className="text-[10px] text-amber-400 font-mono">{p.code}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
};
