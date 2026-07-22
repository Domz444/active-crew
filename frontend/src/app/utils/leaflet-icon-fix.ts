import * as L from 'leaflet';

const CDN_BASE = 'https://unpkg.com/leaflet@1.9.4/dist/images/';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: `${CDN_BASE}marker-icon-2x.png`,
  iconUrl: `${CDN_BASE}marker-icon.png`,
  shadowUrl: `${CDN_BASE}marker-shadow.png`,
});
