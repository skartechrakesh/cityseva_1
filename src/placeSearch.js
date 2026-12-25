import {manualPoint,validPoint} from './location';

// Photon extents use longitude first, with the north-west corner first.
function placeView(p,lat,lng) {
  const neighbourhood=['neighbourhood','neighborhood','quarter','suburb'].includes(p.osm_value) || p.type==='locality';
  const zoom=neighbourhood ? 16 : {country:4,state:6,county:9,city:11,district:13,street:15}[p.type];
  let bounds;
  if(Array.isArray(p.extent) && p.extent.length===4) {
    const [west,a,east,b]=p.extent;
    if(validPoint(a,west) && validPoint(b,east) && west<east && a!==b &&
       west<=lng && lng<=east && Math.min(a,b)<=lat && lat<=Math.max(a,b)) {
      bounds=[[Math.min(a,b),west],[Math.max(a,b),east]];
    }
  }
  const broad=Number.isFinite(zoom) || (bounds && (bounds[1][0]-bounds[0][0]>.02 || bounds[1][1]-bounds[0][1]>.02));
  // Never submit an administrative centre as an incident.
  return broad ? {locationSource:'area',lat,lng,bounds,zoom:zoom || 14,neighbourhood} : manualPoint(lat,lng);
}

export function parsePlaces(data) {
  if (!Array.isArray(data?.features)) throw new Error('Invalid location response');
  const results=[];
  for(const feature of data.features) {
    if(feature?.geometry?.type!=='Point' || !Array.isArray(feature.geometry.coordinates)) continue;
    const [lng,lat]=feature.geometry.coordinates;
    if(!validPoint(lat,lng)) continue;
    const p=feature.properties || {};
    const street=[p.housenumber,p.street].filter(Boolean).join(' ');
    const parts=[p.name,street,p.locality,p.district,p.city,p.county,p.state,p.postcode,p.country];
    const label=[...new Set(parts.filter(v=>typeof v==='string' && v.trim()))].join(', ');
    if(!label || results.some(r=>r.lat===lat && r.lng===lng)) continue;
    const view=placeView(p,lat,lng);
    results.push({...view,label,name:p.name || street,city:p.city || '',street:p.street || (p.type==='street'?p.name:'') || '',
      door:p.housenumber==null?'':String(p.housenumber)});
    if(results.length===6) break;
  }
  return results;
}

function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
}

export function rankPlaces(places,query) {
  const [first,...rest]=query.split(',').map(normalize).filter(Boolean);
  if(!first) return [];
  const ranked=places.map(place=>{
    const label=normalize(place.label);
    const exact=normalize(place.name || '')===first;
    const matches=label.includes(first);
    const context=rest.filter(token=>label.includes(token)).length;
    const partial=!matches && rest.length>0;
    return {place:{...place,partial},score:(exact?10:matches?5:0)+context};
  }).sort((a,b)=>b.score-a.score);
  return ranked.map(r=>r.place);
}

async function lookup(query,signal,scope) {
  const url=new URL(import.meta.env.VITE_PHOTON_URL || 'https://photon.komoot.io/api/');
  url.searchParams.set('q',query);
  url.searchParams.set('limit',scope?'15':'6');
  if(scope) {
    const {lat,lng,radius}=scope;
    const dy=radius/111;
    const dx=dy/Math.max(0.1,Math.cos(lat*Math.PI/180));
    url.searchParams.set('lat',lat.toFixed(3));
    url.searchParams.set('lon',lng.toFixed(3));
    url.searchParams.set('bbox',[Math.max(-180,lng-dx),Math.max(-90,lat-dy),Math.min(180,lng+dx),Math.min(90,lat+dy)].map(n=>n.toFixed(4)).join(','));
  }
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok) throw new Error('Location lookup failed');
  return parsePlaces(await response.json());
}

export function searchScope(place) {
  if(!place?.name || place.locationSource!=='area' || place.zoom<11) return null;
  const name=[...new Set([place.name,place.city].filter(Boolean))].join(', ');
  return {name,lat:place.lat,lng:place.lng,radius:place.zoom>=15?4:12};
}

function tokens(text) {
  return (text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [])
    .map(word=>/^(g(?:au|ow|ou)th?am)$/.test(word)?'gautam':word);
}

export function localRank(places,query,scope) {
  const words=tokens(query);
  return places.map(place=>{
    const distance=111.195*Math.hypot(place.lat-scope.lat,(place.lng-scope.lng)*Math.cos(scope.lat*Math.PI/180));
    const text=tokens([place.name,place.street,place.door].join(' '));
    const exact=normalize(place.name)===normalize(query);
    const match=words.length>0 && words.every(word=>text.includes(word));
    return {...place,distance,exact,matched:match};
  }).filter(p=>p.matched && p.distance<=scope.radius)
    .sort((a,b)=>Number(b.exact)-Number(a.exact)||a.distance-b.distance);
}

// Category search catches expanded names such as "Goutam High School".
// These are visual references only. A resident must place the incident pin.
async function nearbySchools(scope,signal) {
  const url=new URL('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates');
  const {lat,lng}=scope;
  const dx=0.03/Math.max(.1,Math.cos(lat*Math.PI/180));
  url.search=new URLSearchParams({SingleLine:'School',location:[lng,lat].join(','),
    searchExtent:[lng-dx,lat-.03,lng+dx,lat+.03].join(','),f:'json',
    maxLocations:50,outFields:'Addr_type,PlaceName',forStorage:false});
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok) throw new Error('School lookup unavailable');
  const data=await response.json();
  if(!Array.isArray(data?.candidates)) throw new Error('No school directory');
  return data.candidates.flatMap(item=>{
    const name=item.attributes?.PlaceName;
    const {x,y}=item.location || {};
    if(!name || item.attributes.Addr_type!=='POI' || !validPoint(y,x)) return [];
    return [{name,lat:y,lng:x,label:item.address || name,locationSource:'area',
      referenceOnly:true,neighbourhood:true,zoom:18,source:'Esri'}];
  });
}

export async function findPlaces(query,signal,scope) {
  if(scope) {
    const text=query.trim().replace(/\s+/g,' ');
    const school=/\bschools?\b/i.test(text);
    const tasks=[lookup(text,signal,scope)];
    if(school) tasks.push(nearbySchools(scope,signal));
    const responses=await Promise.allSettled(tasks);
    if(signal?.aborted || responses.every(r=>r.status==='rejected')) throw new Error('Search unavailable');
    const places=responses.flatMap(r=>r.status==='fulfilled'?r.value:[]);
    const hits=localRank(places,text.split(',')[0],scope);
    return hits.filter((p,i)=>!hits.slice(0,i).some(prev=>prev.name===p.name && Math.abs(p.distance-prev.distance)<0.03)).slice(0,6);
  }
  const parts=query.split(',').map(s=>s.trim()).filter(Boolean);
  if(!parts.length) return [];
  const ranked=rankPlaces(await lookup(parts.join(', '),signal),query);
  const matched=ranked.filter(place=>!place.partial);
  if(matched.length) return matched;
  // Retry the neighbourhood by itself only if its town also matches.
  if(parts.length>1 && parts[0].length>=3 && !signal?.aborted) {
    try {
      const nearby=rankPlaces(await lookup(parts[0],signal),query)
        .filter(p=>!p.partial && normalize(p.label).includes(normalize(parts[1])));
      if(nearby.length) return nearby;
    } catch(error) {
      if(signal?.aborted || !ranked.length) throw error;
    }
  }
  return ranked.filter(p=>p.locationSource==='area');
}
