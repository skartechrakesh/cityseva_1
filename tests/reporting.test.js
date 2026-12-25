import {it,expect} from 'vitest';
import {deadlineCounts,localDay,reportCsv,selectReports} from '../src/reporting';

const today='2026-12-24';
const base={refNumber:'CS-1',createdAt:new Date(2026,11,24,0,0).getTime(),
  ward:'Market',category:'Roads',status:'Assigned',targetDate:'2026-12-23'};
it('combines filters with inclusive local dates',()=>{
  const end={...base,createdAt:new Date(2026,11,24,23,59,59,999).getTime()};
  expect(localDay(end.createdAt)).toBe(today);
  const rows=[base,end,{...base,createdAt:end.createdAt+1},{...base,createdAt:base.createdAt-1},
    {...base,ward:'Other'},{...base,category:'Others'},{...base,status:'Reopened'},
    {...base,targetDate:today},{...base,createdAt:undefined}];
  expect(selectReports(rows,{from:today,to:today,ward:'Market',category:'Roads',status:'Assigned',overdue:true},today)).toEqual([base,end]);
  expect(selectReports(rows,{from:today,to:'2026-12-23'},today)).toEqual([]);
  expect(selectReports(rows,{},today)).toEqual(rows);
});
it('excludes closed and duplicate tickets from active deadlines',()=>{
  const rows=[base,{...base,status:'Verified & Closed'},{...base,status:'Rejected as Duplicate'},
    {...base,targetDate:today},{...base,targetDate:''},{...base,targetDate:'2026-12-25'}];
  expect(deadlineCounts(rows,today)).toEqual({active:4,overdue:1,dueToday:1,unscheduled:1});
  expect(selectReports(rows,{overdue:true},today)).toEqual([base]);
});
it('exports an operational allowlist with escaped CSV values',()=>{
  const csv=reportCsv([{...base,citizenId:'PRIVATE',workNote:'PRIVATE',beforePhoto:'PRIVATE',
    description:'PRIVATE',timeline:['PRIVATE'],department:'Works, "North"',assignedTeam:' =1+1'}],today);
  expect(csv).not.toContain('PRIVATE');
  expect(csv).toContain('"Works, ""North""","\' =1+1"');
  expect(csv).toContain('"CS-1","2026-12-24"');
  expect(csv.endsWith('"Yes"\r\n')).toBe(true);
});
