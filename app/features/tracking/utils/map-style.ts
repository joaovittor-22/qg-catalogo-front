import type { StyleSpecification } from 'maplibre-gl'

/**
 * Estilo próprio do mapa de rastreio, sobre dados do OpenStreetMap no esquema
 * OpenMapTiles. Fica versionado aqui — nada de estilo de terceiro em runtime —
 * e usa as cores do cardápio: papel creme, verde da marca e pouco ruído, para
 * a rota e a moto serem o que salta aos olhos.
 */
const palette = {
  land: '#f6f2e6',
  residential: '#f1ecde',
  green: '#dcebd6',
  wood: '#cfe3c8',
  water: '#c5dfe2',
  waterLine: '#a9cfd4',
  building: '#e9e2d0',
  buildingEdge: '#ddd4be',
  roadCasing: '#dcd4bf',
  road: '#ffffff',
  roadMajor: '#fff6dc',
  roadMajorCasing: '#e6c877',
  path: '#d9d0b8',
  rail: '#c9c2b0',
  label: '#566055',
  labelStrong: '#27352b',
  halo: '#fbf8ee',
}

const font = ['Noto Sans Regular']
const fontBold = ['Noto Sans Bold']

export interface MapStyleOptions {
  /** TileJSON (…/planet) ou modelo de tile (…/{z}/{x}/{y}.pbf). */
  tilesUrl: string
  glyphsUrl: string
}

export function buildMapStyle({ tilesUrl, glyphsUrl }: MapStyleOptions): StyleSpecification {
  const isTemplate = tilesUrl.includes('{z}')
  return {
    version: 8,
    name: 'Cardápio — rastreio',
    glyphs: glyphsUrl,
    sources: {
      osm: {
        type: 'vector',
        ...(isTemplate ? { tiles: [tilesUrl], maxzoom: 14 } : { url: tilesUrl }),
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      },
    },
    layers: [
      { id: 'fundo', type: 'background', paint: { 'background-color': palette.land } },
      {
        id: 'residencial',
        type: 'fill',
        source: 'osm',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood']]],
        paint: { 'fill-color': palette.residential },
      },
      {
        id: 'vegetacao',
        type: 'fill',
        source: 'osm',
        'source-layer': 'landcover',
        paint: {
          'fill-color': ['match', ['get', 'class'], 'wood', palette.wood, palette.green],
          'fill-opacity': 0.75,
        },
      },
      {
        id: 'parque',
        type: 'fill',
        source: 'osm',
        'source-layer': 'park',
        paint: { 'fill-color': palette.green },
      },
      {
        id: 'agua',
        type: 'fill',
        source: 'osm',
        'source-layer': 'water',
        paint: { 'fill-color': palette.water },
      },
      {
        id: 'rio',
        type: 'line',
        source: 'osm',
        'source-layer': 'waterway',
        paint: {
          'line-color': palette.waterLine,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.6, 16, 3],
        },
      },
      {
        id: 'predio',
        type: 'fill',
        source: 'osm',
        'source-layer': 'building',
        minzoom: 14,
        paint: {
          'fill-color': palette.building,
          'fill-outline-color': palette.buildingEdge,
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15.5, 1],
        },
      },
      {
        id: 'trilho',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        filter: ['==', ['get', 'class'], 'rail'],
        paint: { 'line-color': palette.rail, 'line-width': 1, 'line-dasharray': [3, 3] },
      },
      {
        id: 'caminho',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 15,
        filter: ['in', ['get', 'class'], ['literal', ['path', 'track']]],
        paint: { 'line-color': palette.path, 'line-width': 1.2, 'line-dasharray': [2, 2] },
      },
      {
        id: 'rua-contorno',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['minor', 'service', 'tertiary', 'secondary']],
        ],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': palette.roadCasing,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 12, 1, 15, 6, 18, 22],
        },
      },
      {
        id: 'avenida-contorno',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 7,
        filter: ['in', ['get', 'class'], ['literal', ['primary', 'trunk', 'motorway']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': palette.roadMajorCasing,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 7, 1, 13, 4.5, 18, 28],
        },
      },
      {
        id: 'rua',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['minor', 'service', 'tertiary', 'secondary']],
        ],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': palette.road,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 12, 0.5, 15, 4.2, 18, 18],
        },
      },
      {
        id: 'avenida',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 7,
        filter: ['in', ['get', 'class'], ['literal', ['primary', 'trunk', 'motorway']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': palette.roadMajor,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 7, 0.5, 13, 3, 18, 24],
        },
      },
      {
        id: 'numero-da-casa',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'housenumber',
        minzoom: 17,
        layout: { 'text-field': ['get', 'housenumber'], 'text-font': font, 'text-size': 10 },
        paint: {
          'text-color': palette.label,
          'text-halo-color': palette.halo,
          'text-halo-width': 1,
        },
      },
      {
        id: 'nome-da-rua',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'transportation_name',
        minzoom: 13,
        layout: {
          'symbol-placement': 'line',
          'text-field': ['coalesce', ['get', 'name:pt'], ['get', 'name']],
          'text-font': font,
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10, 17, 13],
          'text-letter-spacing': 0.02,
        },
        paint: {
          'text-color': palette.label,
          'text-halo-color': palette.halo,
          'text-halo-width': 1.6,
        },
      },
      {
        id: 'bairro',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'place',
        minzoom: 11,
        filter: ['in', ['get', 'class'], ['literal', ['suburb', 'neighbourhood', 'quarter']]],
        layout: {
          'text-field': ['coalesce', ['get', 'name:pt'], ['get', 'name']],
          'text-font': fontBold,
          'text-size': 11,
          'text-transform': 'uppercase',
          'text-letter-spacing': 0.12,
        },
        paint: {
          'text-color': palette.label,
          'text-halo-color': palette.halo,
          'text-halo-width': 1.4,
          'text-opacity': 0.8,
        },
      },
      {
        id: 'cidade',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'place',
        maxzoom: 13,
        filter: ['in', ['get', 'class'], ['literal', ['city', 'town', 'village']]],
        layout: {
          'text-field': ['coalesce', ['get', 'name:pt'], ['get', 'name']],
          'text-font': fontBold,
          'text-size': ['interpolate', ['linear'], ['zoom'], 6, 12, 12, 18],
        },
        paint: {
          'text-color': palette.labelStrong,
          'text-halo-color': palette.halo,
          'text-halo-width': 1.8,
        },
      },
    ],
  }
}
