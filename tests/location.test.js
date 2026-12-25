import {it,expect} from 'vitest';
import {devicePoint,manualPoint,hasPin,locationFields,progressFor,wardOnly} from '../src/location';

it('retains actual device coordinates and metre accuracy without snapping',()=>{
  const coords={latitude:-33.8651435,longitude:151.2099001,accuracy:12.35};
  const point=devicePoint(coords);
  expect(locationFields(point)).toEqual({lat:coords.latitude,lng:coords.longitude,locationSource:'gps',accuracy:12.35});
  expect(hasPin(point)).toBe(true);
  expect(()=>devicePoint({...coords,accuracy:-1})).toThrow();
});
it('accepts geographic bounds and never uses legacy screen coordinates',()=>{
  for(const [lat,lng] of [[90,-180],[-90,180],[0,0]]) {
    expect(locationFields(manualPoint(lat,lng))).toEqual({lat,lng,locationSource:'manual',accuracy:null});
  }
  expect(hasPin({lat:46,lng:52})).toBe(false);
  expect(hasPin(wardOnly)).toBe(false);
  expect(locationFields(wardOnly)).toEqual(wardOnly);
  for(const pair of [[91,30],[0,-181],[null,2],[NaN,0],[0,Infinity]]) expect(()=>manualPoint(...pair)).toThrow();
  expect(()=>locationFields({lat:46,lng:52})).toThrow();
});
it('distinguishes reopening, duplicate rejection and confirmed closure',()=>{
  expect(progressFor('Reopened')).toBe(0);
  expect(progressFor('Rejected as Duplicate')).toBe(-1);
  expect(progressFor('Awaiting Confirmation')).toBe(4);
  expect(progressFor('Verified & Closed')).toBe(5);
});
