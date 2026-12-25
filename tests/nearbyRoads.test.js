import {expect,it,vi} from 'vitest';
import {nearbyNames,lookupRoads} from '../src/nearbyRoads';

const road=name=>({properties:{type:'street',osm_key:'highway',name}});
it('keeps unique named streets and excludes neighbourhood labels',()=>{
  const area={properties:{name:'Sai Nagar',osm_key:'place',type:'locality'}};
  expect(nearbyNames({features:[area,road('Road A'),road('Road A'),road(' '),road('Road B')]})).toEqual(['Road A','Road B']);
  expect(nearbyNames({features:[area]})).toEqual([]);
});
it('only sends rounded coordinates to the nearby roads service',async()=>{
  const request=vi.fn().mockResolvedValue({ok:true,json:async()=>({features:[]})});
  vi.stubGlobal('fetch',request);
  try {
    await lookupRoads(14.760404,78.553006);
    const params=request.mock.calls[0][0].searchParams;
    expect(params.get('lat')).toBe('14.760');
    expect(params.get('lon')).toBe('78.553');
    expect(params.get('osm_tag')).toBe('highway');
    await expect(lookupRoads(92,0)).rejects.toThrow();
    expect(request).toHaveBeenCalledTimes(1);
  } finally {vi.unstubAllGlobals()}
});
