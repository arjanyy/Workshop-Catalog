import test from 'node:test';
import assert from 'node:assert/strict';
import { Workshop, filterWorkshops, summarize, chartData } from '../js/catalog.js';
const rows = [
  {id:1,title:'Fetch',category:'JS',hours:4},
  {id:2,title:'Arrays',category:'JS',hours:2},
  {id:3,title:'UX',category:'Design',hours:3}
];
test('01 — Class Workshop/getLabel', () => assert.equal(new Workshop(rows[0]).getLabel(), 'Fetch — 4 orë'));
test('02 — filter by category', () => assert.equal(filterWorkshops(rows, '', 'JS').length,2));
test('03 — search is case insensitive', () => assert.equal(filterWorkshops(rows,'fEtCh','all').length,1));
test('04 — sort descending numeric', () => assert.deepEqual(filterWorkshops(rows,'','all','hoursDesc').map(x=>x.hours),[4,3,2]));
test('05 — sort title ascending', () => assert.deepEqual(filterWorkshops(rows,'','all','titleAsc').map(x=>x.title),['Arrays','Fetch','UX']));
test('06 — original array is not mutated', () => {const prev=rows.map(r=>r.id); filterWorkshops(rows);assert.deepEqual(rows.map(r=>r.id),prev)});
test('07 — summarize totals', () => assert.deepEqual(summarize(rows),{count:3,hours:9,average:3}));
test('08 — summarize empty list', () => assert.deepEqual(summarize([]),{count:0,hours:0,average:0}));
test('09 — chart data categories', () => assert.deepEqual(chartData(rows),[{category:'JS',hours:6},{category:'Design',hours:3}]));
test('10 — chart data empty', () => assert.deepEqual(chartData([]),[]));
