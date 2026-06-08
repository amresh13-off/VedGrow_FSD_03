import { splitByQuery } from '../src/utils/highlight.js';

let pass = 0;
let fail = 0;
const check = (label, cond, extra = '') => {
  if (cond) { console.log(`  ✅ ${label}`); pass++; }
  else { console.log(`  ❌ ${label}  ${extra}`); fail++; }
};
const eq = (label, a, b) => check(label, JSON.stringify(a) === JSON.stringify(b),
  `expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

console.log('▶ Empty / no query');
eq('no query -> single non-match segment',
  splitByQuery('hello world', ''),
  [{ text: 'hello world', match: false }]);
eq('no text -> empty array', splitByQuery('', 'foo'), []);
eq('null text -> empty array', splitByQuery(null, 'foo'), []);

console.log('\n▶ Single match');
const r1 = splitByQuery('Mechanical Keyboard', 'keyboard');
check('has 2 segments', r1.length === 2);
eq('first is non-match (case-preserved)', r1[0], { text: 'Mechanical ', match: false });
eq('second is match (case-preserved)', r1[1], { text: 'Keyboard', match: true });

console.log('\n▶ Case-insensitive match');
const r2 = splitByQuery('PROGRAMMER book', 'programmer');
check('1 match', r2.filter(p => p.match).length === 1);
eq('matched text keeps original case', r2.find(p => p.match).text, 'PROGRAMMER');

console.log('\n▶ Multiple matches');
const r3 = splitByQuery('abc abc abc', 'abc');
check('3 match segments', r3.filter(p => p.match).length === 3);

console.log('\n▶ Regex metachars are escaped');
const r4 = splitByQuery('price (USD)', '(usd)');
check('metachars in query are escaped (no crash)', Array.isArray(r4));
check('1 match segment', r4.filter(p => p.match).length === 1);
eq('match text is (USD)', r4.find(p => p.match).text, '(USD)');

console.log('\n▶ No match -> single non-match');
const r5 = splitByQuery('hello world', 'zzz');
eq('entire text as one non-match', r5, [{ text: 'hello world', match: false }]);

console.log(`\n=========================================`);
console.log(`✅ Passed: ${pass}   ❌ Failed: ${fail}`);
console.log(`=========================================`);
process.exitCode = fail > 0 ? 1 : 0;
