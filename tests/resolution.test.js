import {it,expect} from 'vitest';
import {averageResolution} from '../src/resolution';
const closed = updatedAt=>({status:'Verified & Closed',createdAt:0,updatedAt});
it('uses the appropriate unit and only counts valid closed complaints',()=>{
  expect(averageResolution([closed(1000), closed(3000),closed(-5),{...closed(50000),status:'Pending'}],'en')).toBe('2 seconds');
  expect(averageResolution([closed(86400000)],'en')).toBe('1 day');
  expect(averageResolution([closed(3600000)],'en')).toBe('1 hour');
  expect(averageResolution([closed(120000)],'en')).toBe('2 minutes');
});
it('does not present missing data as zero',()=>{
  for (const lang of ['en','te','hi']) {
    expect(averageResolution([closed(undefined)],lang)).toBe('—');
    expect(averageResolution([closed(125)],lang)).toContain('125');
  }
});
