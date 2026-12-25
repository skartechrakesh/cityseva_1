import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {manualPoint,validPoint} from './location';
import {usePreferences} from './preferences';

function motion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? {animate:false} : {animate:true,duration:0.85};
}

const limit = 85.05112878;
export default function GeoMap({points, onPick, onSelect, focus, area}) {
  const host=useRef(null);
  const mapRef=useRef(null);
  const handlers=useRef({});
  const movedPin=useRef(false);
  const [recenter,setRecenter]=useState(0);
  const [failed,setFailed]=useState(false);
  const [satellite,setSatellite]=useState(false);
  const [roads,setRoads]=useState(true);
  const [roadError,setRoadError]=useState(false);
  const [retry,setRetry]=useState(0);
  const {tr}=usePreferences();
  useEffect(()=>{
    handlers.current={onPick,onSelect,move({lat,lng}){
      if(!onPick || !validPoint(lat,lng)) return;
      movedPin.current=true;
      onPick(manualPoint(lat,lng));
    }};
  });
  useEffect(()=>{
    const map=L.map(host.current,{scrollWheelZoom:true,wheelPxPerZoomLevel:100,wheelDebounceTime:40,
      dragging:true,touchZoom:true,inertia:motion().animate,inertiaDeceleration:2200,
      inertiaMaxSpeed:1500,easeLinearity:0.32,zoomSnap:1,zoomDelta:1,minZoom:2,maxZoom:19,
      maxBounds:[[-limit,-180],[limit,180]],maxBoundsViscosity:1}).setView([21,78],4);
    mapRef.current=map;
    // Leaflet interprets a horizontal trackpad swipe as a zoom. Keep horizontal
    // gestures in the map pane and let Leaflet handle vertical zoom and pinch.
    const node=host.current;
    let frame=0, dx=0, dy=0, lastSwipe=-Infinity;
    function panWheel(e) {
      if(e.ctrlKey || e.metaKey) return;
      const horizontal=e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if(!horizontal || (!e.shiftKey && Math.abs(horizontal)<Math.abs(e.deltaY))) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const scale=e.deltaMode===1?16:e.deltaMode===2?node.clientWidth:1;
      dx+=horizontal*scale;
      if(!e.shiftKey) dy+=e.deltaY*scale;
      if(e.timeStamp-lastSwipe>160) map.stop();
      lastSwipe=e.timeStamp;
      if(frame) return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        map.panBy([Math.round(dx),Math.round(dy)],{animate:false});
        dx-=Math.round(dx);
        dy-=Math.round(dy);
      });
    }
    node.addEventListener('wheel',panWheel,{passive:false,capture:true});
    map.on('click',({latlng:{lat,lng}})=>{
      if (handlers.current.onPick && map.getZoom()<15) {
        map.flyTo([lat,lng],Math.min(16,map.getZoom()+3),motion());
        return;
      }
      handlers.current.move({lat,lng});
    });
    const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}));
    observer.observe(host.current);
    return ()=>{
      node.removeEventListener('wheel',panWheel,true);
      cancelAnimationFrame(frame);
      observer.disconnect();
      map.remove();
      mapRef.current=null;
    };
  },[]);
  useEffect(()=>{
    const map=mapRef.current;
    const options={keepBuffer:4,updateWhenIdle:false,updateInterval:90,updateWhenZooming:false};
    const tiles = satellite ? L.tileLayer(
      'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
        ...options,attribution:'<a href="https://goto.arcgisonline.com/maps/World_Imagery">Esri World Imagery</a> · Vantor, Earthstar Geographics, GIS User Community',
        maxNativeZoom:17,maxZoom:19,noWrap:true
      }) : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
        ...options,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom:19,noWrap:true
      });
    tiles.on('loading',()=>setFailed(false));
    tiles.on('tileerror',()=>setFailed(true));
    tiles.addTo(map);
    return ()=>{tiles.off('tileerror loading');tiles.remove()};
  },[satellite,retry]);
  useEffect(()=>{
    if(!roads) return;
    const layer=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{
      minZoom:12,maxNativeZoom:18,maxZoom:19,noWrap:true,zIndex:3,
      keepBuffer:4,updateWhenIdle:false,updateInterval:100,updateWhenZooming:false,
      attribution:'Esri, HERE, Garmin, © OpenStreetMap contributors'
    });
    layer.on('loading',()=>setRoadError(false));
    layer.on('tileerror',()=>setRoadError(true));
    layer.addTo(mapRef.current);
    return ()=>{layer.off('tileerror loading');layer.remove()};
  },[roads,retry]);
  function pan(direction) {
    const map=mapRef.current;
    map.stop();
    map.panBy([direction*Math.round(map.getSize().x*0.4),0],{...motion(),duration:0.38});
  }
  const areaKey=area ? JSON.stringify([area.lat,area.lng,area.zoom,area.bounds,area.neighbourhood,area.name]) : '';
  const editable=Boolean(onPick);
  const pins=points.filter(p=>Math.abs(p.lat)<=limit);
  const boundsKey=JSON.stringify(pins.map(p=>[p.lat,p.lng,p.accuracy]));
  useEffect(()=>{
    const map=mapRef.current;
    const group=L.layerGroup().addTo(map);
    if(areaKey) {
      const [lat,lng,,,neighbourhood,name]=JSON.parse(areaKey);
      if(neighbourhood && name) {
        const title=document.createElement('strong');
        title.textContent=name;
        L.circleMarker([lat,lng],{radius:10,weight:3,color:'#196040',fillColor:'#fff9ed',fillOpacity:0.7,
          dashArray:'4 3',interactive:false}).addTo(group)
          .bindTooltip(title,{permanent:true,direction:'top',offset:[0,-10],className:'area-label'});
      }
    }
    for(const pin of points.filter(p=>Math.abs(p.lat)<=limit)) {
      const coords=[pin.lat,pin.lng];
      if(pin.accuracy) L.circle(coords,{radius:pin.accuracy,interactive:false,color:'#236a50',weight:1}).addTo(group);
      if(editable) {
        const icon=L.divIcon({className:'issue-pin',iconSize:[36,44],iconAnchor:[18,42]});
        const marker=L.marker(coords,{icon,draggable:true,autoPan:true,title:'Drag to adjust the issue location'}).addTo(group);
        marker.on('dragend',()=>handlers.current.move(marker.getLatLng()));
        continue;
      }
      const dot=L.circleMarker(coords,{radius:9,fillColor:'#155338',fillOpacity:1,color:'#fff9ed',weight:3,
        interactive:Boolean(onSelect),bubblingMouseEvents:false}).addTo(group);
      if(onSelect) {
        const label=document.createElement('span');
        label.textContent=pin.refNumber;
        dot.bindTooltip(label).on('click',()=>handlers.current.onSelect(pin));
      }
    }
    return ()=>group.remove();
  },[points,onSelect,areaKey,editable]);
  useEffect(()=>{
    const map=mapRef.current;
    if(movedPin.current) {
      movedPin.current=false;
      return;
    }
    if(areaKey) {
      const [lat,lng,zoom,extent]=JSON.parse(areaKey);
      if(extent) map.flyToBounds(extent,{padding:[16,16],maxZoom:zoom,...motion()});
      else map.flyTo([lat,lng],zoom,motion());
      return;
    }
    const bounds=L.latLngBounds([]);
    for (const [lat,lng,radius] of JSON.parse(boundsKey)) {
      const point=L.latLng(lat,lng);
      bounds.extend(radius ? point.toBounds(radius*2) : point);
    }
    if (bounds.isValid()) map.flyToBounds(bounds,{padding:[30,30],maxZoom:Math.max(17,map.getZoom()),...motion()});
  },[boundsKey,focus,areaKey,recenter]);
  return <>
    <div className="geo-row">
      <div className="layer-switch" role="group" aria-label={tr('Map style','మ్యాప్ శైలి','नक्शे का प्रकार')}>
        <button type="button" aria-pressed={!satellite} onClick={()=>setSatellite(false)}>{tr('Streets','వీధులు','सड़कें')}</button>
        <button type="button" aria-pressed={satellite} onClick={()=>setSatellite(true)}>{tr('Satellite','ఉపగ్రహం','उपग्रह')}</button>
      </div>
      <label className="road-toggle"><input type="checkbox" checked={roads} onChange={e=>{setRoadError(false);setRoads(e.target.checked)}}/>{tr('Street names','వీధి పేర్లు','सड़क के नाम')}</label>
      {(area || pins.length>0) && <button type="button" onClick={()=>setRecenter(n=>n+1)}>{tr('Recenter','మధ్యకు తీసుకురండి','फिर से केंद्र में लाएँ')}</button>}
      {(failed || roadError) && <button type="button" onClick={()=>setRetry(n=>n+1)}>{tr('Retry map','మళ్లీ ప్రయత్నించండి','दोबारा कोशिश करें')}</button>}
    </div>
    <div className="map-frame">
      <div className="geo-map" ref={host} aria-label={tr('Issue location','సమస్య స్థానం','समस्या का स्थान')}/>
      <button type="button" className="pan-left" aria-label={tr('Pan left','ఎడమకు','बाएँ')} onClick={()=>pan(-1)}><ArrowLeft size={18}/></button>
      <button type="button" className="pan-right" aria-label={tr('Pan right','కుడికి','दाएँ')} onClick={()=>pan(1)}><ArrowRight size={18}/></button>
    </div>
    {roadError && <p role="alert">{tr('Some street labels could not load. Retry the map.','కొన్ని వీధి పేర్లు లోడ్ కాలేదు.','कुछ सड़क नाम लोड नहीं हुए।')}</p>}
    {failed && <p role="alert">{tr('Map tiles could not load. Check your connection or use coordinates.','మ్యాప్ లోడ్ కాలేదు. కోఆర్డినేట్లు వాడండి.','नक्शा लोड नहीं हुआ। निर्देशांक का उपयोग करें।')}</p>}
    {points.length!==pins.length && <p role="alert">Coordinates beyond the map’s polar limits are listed only.</p>}
  </>;
}
