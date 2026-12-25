// The old SVG used screen percentages in lat/lng. A source is required to
// distinguish geographic pins from those legacy values, even when in range.
export function validPoint(lat,lng) {
  return Number.isFinite(lat) && Math.abs(lat)<=90 && Number.isFinite(lng) && Math.abs(lng)<=180;
}

export function hasPin(row) {
  return row && ['gps','manual'].includes(row.locationSource) && validPoint(row.lat,row.lng);
}

export function manualPoint(lat,lng) {
  if (!validPoint(lat,lng)) throw new RangeError('Invalid coordinates');
  return {lat,lng,locationSource:'manual',accuracy:null};
}

export function devicePoint({latitude,longitude,accuracy}) {
  if (!validPoint(latitude,longitude) || !Number.isFinite(accuracy) || accuracy<=0 || accuracy>40100000)
    throw new RangeError('Invalid device location');
  return {lat:latitude,lng:longitude,locationSource:'gps',accuracy};
}

export const wardOnly = {lat:null,lng:null,locationSource:'ward',accuracy:null};

export function locationFields(row) {
  if (row.locationSource==='ward' && row.lat===null && row.lng===null) return wardOnly;
  if (row.locationSource==='manual') return manualPoint(row.lat,row.lng);
  if (row.locationSource==='gps') return devicePoint({latitude:row.lat,longitude:row.lng,accuracy:row.accuracy});
  throw new RangeError('Choose a location or use ward only.');
}

export function progressFor(status) {
  const step = {Pending:0,Reviewed:0,Assigned:1,'In Progress':2,'Evidence Submitted':3,
    'Awaiting Confirmation':4,'Verified & Closed':5,Reopened:0};
  return step[status] ?? -1;
}
