import {it,expect} from 'vitest';
import {parsePlaces} from '../src/placeSearch';
import {locationFields} from '../src/location';

it('uses GeoJSON longitude first and only saves the selected pin',()=>{
  const place={geometry:{type:'Point',coordinates:[78.47,17.36]},properties:{name:'Landmark',city:'Hyderabad'}};
  const results=parsePlaces({features:[place,place,null,{...place,geometry:{type:'Point',coordinates:[77,95]}}]});
  expect(results).toHaveLength(1);
  expect(results[0].label).toBe('Landmark, Hyderabad');
  expect(locationFields(results[0])).toEqual({lat:17.36,lng:78.47,accuracy:null,locationSource:'manual'});
});
it('distinguishes an empty search from a failed response',()=>{
  expect(parsePlaces({features:[]})).toEqual([]);
  expect(()=>parsePlaces({error:true})).toThrow();
});
it('fits the Andhra Pradesh region without creating a reportable centre pin',()=>{
  const geometry={type:'Point',coordinates:[80.186381,15.924091]};
  const properties={type:'state',name:'Andhra Pradesh',extent:[76.75,19.98,84.77,12.61]};
  const [area]=parsePlaces({features:[{geometry,properties}]});
  expect(area).toMatchObject({locationSource:'area',zoom:6,bounds:[[12.61,76.75],[19.98,84.77]]});
  expect(()=>locationFields(area)).toThrow();
});
it('keeps street addresses precise and zooms out for cities without bounds',()=>{
  const geometry={type:'Point',coordinates:[78.474,17.36]};
  const result=type=>parsePlaces({features:[{geometry,properties:{name:'Test',type}}]})[0];
  expect(result('city').locationSource).toBe('area');
  expect(result('house').locationSource).toBe('manual');
});

import {rankPlaces,findPlaces} from '../src/placeSearch';
import {vi} from 'vitest';
const ymr={geometry:{type:'Point',coordinates:[78.5572322,14.7609613]},properties:{type:'locality',osm_value:'neighbourhood',name:'YMR Colony',city:'Proddatur',state:'Andhra Pradesh'}};
const town={geometry:{type:'Point',coordinates:[78.55,14.75]},properties:{type:'city',name:'Proddatur',state:'Andhra Pradesh'}};
const query='ymr colony,proddatur ,andhra pradesh';
it('focuses YMR Colony instead of Proddatur and requires the user to choose an issue pin',()=>{
  const [first,second]=rankPlaces(parsePlaces({features:[town,ymr]}),query);
  expect(first).toMatchObject({name:'YMR Colony',zoom:16,neighbourhood:true,partial:false,lat:14.7609613,lng:78.5572322});
  expect(second.partial).toBe(true);
  expect(()=>locationFields(first)).toThrow();
});
it('tries a town-checked neighbourhood lookup before returning a wider area',async()=>{
  const response=features=>({ok:true,json:async()=>({features})});
  const fetchMock=vi.fn().mockResolvedValueOnce(response([town])).mockResolvedValueOnce(response([ymr]));
  vi.stubGlobal('fetch',fetchMock);
  try {
    expect((await findPlaces(query))[0].name).toBe('YMR Colony');
    expect(fetchMock.mock.calls[1][0].searchParams.get('q')).toBe('ymr colony');
  } finally {vi.unstubAllGlobals()}
});
