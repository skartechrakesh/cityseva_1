import {validPoint} from './location';

export function addressText(location) {
  const address=location.address || {};
  if(typeof address.text==='string') return address.text;
  return [['Door',address.door],['Street',address.street],['Landmark',address.landmark]]
    .filter(([,value])=>value?.trim()).map(([key,value])=>key+' '+value.trim()).join(' · ');
}

export function addressSuggestions(data,lat,lng) {
  if(!Array.isArray(data?.features)) throw new Error('Invalid address response');
  const suggestions=[];
  for(const feature of data.features) {
    const p=feature?.properties;
    const coords=feature?.geometry?.coordinates;
    if(!Array.isArray(coords) || !validPoint(coords[1],coords[0]) || !p) continue;
    const metres=Math.round(111195*Math.hypot(coords[1]-lat,(coords[0]-lng)*Math.cos(lat*Math.PI/180)));
    const street=p.street || (p.type==='street'?p.name:'');
    const door=p.housenumber==null?'':String(p.housenumber);
    if(metres>150 || (!street && !door) || (door && metres>50)) continue;
    if(!suggestions.some(a=>a.street===street && a.door===door)) suggestions.push({street,door,metres});
  }
  return suggestions.sort((a,b)=>a.metres-b.metres).slice(0,4);
}

export async function lookupAddresses({lat,lng},signal) {
  const url=new URL(import.meta.env.VITE_PHOTON_REVERSE_URL || 'https://photon.komoot.io/reverse');
  url.search=new URLSearchParams({lat:lat.toFixed(4),lon:lng.toFixed(4),radius:0.15,limit:15});
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok) throw new Error('Address lookup failed');
  return addressSuggestions(await response.json(),lat,lng);
}
