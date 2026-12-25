import {validPoint} from './location';

export function nearbyNames(data) {
  if (!Array.isArray(data?.features)) throw new Error('Invalid road lookup');
  const names=new Set();
  for(const {properties:p} of data.features) {
    if(p?.osm_key!=='highway' || p.type!=='street' || typeof p.name!=='string') continue;
    const name=p.name.trim();
    if(name) names.add(name);
    if(names.size===3) break;
  }
  return [...names];
}

// An explicit lookup shares a rounded location, never a ticket or its exact pin.
export async function lookupRoads(lat,lng,signal) {
  if(!validPoint(lat,lng)) throw new Error('Invalid location');
  const url=new URL(import.meta.env.VITE_PHOTON_REVERSE_URL || 'https://photon.komoot.io/reverse');
  url.search=new URLSearchParams({lat:lat.toFixed(3),lon:lng.toFixed(3),limit:10,radius:2,osm_tag:'highway'});
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok) throw new Error('Road lookup unavailable');
  return nearbyNames(await response.json());
}
