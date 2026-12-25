import {expect,it,vi} from 'vitest';
import {findPlaces,localRank,searchScope} from '../src/placeSearch';
import {addressSuggestions,addressText} from '../src/address';
import {locationFields} from '../src/location';

const scope=searchScope({locationSource:'area',name:'YMR Colony',city:'Proddatur',zoom:16,lat:14.761,lng:78.557});
it('matches spelling variants near the colony and excludes other towns and distinct names',()=>{
  const school={name:'Goutam High School Saikuteer Road',lat:14.759,lng:78.550};
  const places=[school,{...school,lat:15.8},{...school,name:'Gouthami School'}];
  for(const spelling of ['Gautham','Gowtham','Gautam','Goutam']) {
    const hits=localRank(places,spelling+' school',scope);
    expect(hits).toHaveLength(1);
    expect(hits[0].name).toBe(school.name);
  }
});
it('uses an area lookup when the primary map lacks the school, without assigning a report pin',async()=>{
  vi.stubGlobal('fetch',vi.fn(async url=>({ok:true,json:async()=>url.hostname.includes('arcgis')?
    {candidates:[{attributes:{PlaceName:'Goutam High School',Addr_type:'POI'},location:{x:78.55,y:14.759}}]}:{features:[]}})));
  try {
    const [result]=await findPlaces('gautham school',undefined,scope);
    expect(result).toMatchObject({source:'Esri',referenceOnly:true,locationSource:'area'});
    expect(()=>locationFields(result)).toThrow();
  } finally {vi.unstubAllGlobals()}
});
it('keeps suggested house numbers close to the pin and preserves slashes in the report',()=>{
  const feature=lat=>({properties:{street:'Test Street',housenumber:'3/15-A'},geometry:{coordinates:[78,lat]}});
  const matches=addressSuggestions({features:[feature(14.001),feature(14.0001)]},14,78);
  expect(matches).toHaveLength(1);
  expect(addressText({address:matches[0]})).toBe('Door 3/15-A · Street Test Street');
  expect(addressText({})).toBe('');
});
