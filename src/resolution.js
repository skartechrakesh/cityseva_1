export function averageResolution(complaints,locale) {
  let sum = 0;
  let count = 0;
  for (const {status,createdAt,updatedAt} of complaints) {
    if (status !== 'Verified & Closed' || !Number.isFinite(createdAt) ||
        !Number.isFinite(updatedAt) || updatedAt < createdAt) continue;
    sum += updatedAt - createdAt;
    count++;
  }
  if (!count) return '—';
  const average = sum / count;
  const [unit, divisor] = [['day',86400000],['hour',3600000],['minute',60000],['second',1000],['millisecond',1]]
    .find(([,size])=>average>=size) || ['second',1000];
  return new Intl.NumberFormat(locale,{style:'unit',unit,unitDisplay:'long',maximumFractionDigits:1}).format(average/divisor);
}
