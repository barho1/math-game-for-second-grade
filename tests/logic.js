/* בדיקות לוגיקה (ללא דפדפן) — מחוללי תרגילים, כלכלת המשחק, מדליות */
global.window = {};
const path = require('path');
const R = path.join(__dirname, '..', 'js') + path.sep;
require(R + 'storage.js'); require(R + 'questions.js'); require(R + 'core2.js'); require(R + 'mult.js'); require(R + 'place.js'); require(R + 'time.js'); require(R + 'money.js'); require(R + 'measure.js'); require(R + 'fractions.js'); require(R + 'data.js'); require(R + 'geometry.js');
const MG = global.window.MG, Q = MG.Questions;

const fails = [];
function check(id, desc, cond, extra) {
  if (!cond) fails.push({ id, desc, extra: extra || '' });
}
const N = 3000;

// ---------- 3.1 טווחי מספרים לפי רמה ----------
const MAXBY = { 1: 10, 2: 20, 3: 20, 4: 50, 5: 100 };
for (let lvl = 1; lvl <= 5; lvl++) {
  let over = null, overT = '';
  for (let i = 0; i < N; i++) {
    const t = Q.typesForLevel(lvl)[i % Q.typesForLevel(lvl).length];
    const q = Q.generate(lvl, t, false);
    const visible = (q.html.replace(/<[^>]*>/g, ' ') + ' ' + (q.text || ''));
    const all = visible.match(/\d+/g) || [];
    const mx = Math.max(...all.map(Number), 0);
    // ספירה יכולה להציג עד count, לא עד max
    const cap = t === 'count' ? { 1: 10, 2: 20, 3: 30, 4: 40, 5: 60 }[lvl] : MAXBY[lvl];
    if (mx > cap && !over) { over = mx; overT = t; }
  }
  check('63/66/70/71/72-L' + lvl, 'טווח מספרים ברמה ' + lvl, over === null, over ? 'הופיע ' + over + ' בסוג ' + overT : '');
}

// ---------- 3.1 סוגי תרגילים פתוחים לפי רמה ----------
const t1 = Q.typesForLevel(1);
check('64', 'רמה 1 — הסוגים המותרים', ['count','visual','add','sub','compare','sequence'].every(t => t1.includes(t)));
check('65', 'רמה 1 — אין השלמת נעלם/בעיות מילוליות', !t1.includes('missing') && !t1.includes('word'), 'בפועל: ' + t1.join(','));
check('69', 'רמה 2 — יש השלמת נעלם ובעיות מילוליות', Q.typesForLevel(2).includes('missing') && Q.typesForLevel(2).includes('word'));

// ---------- 3.2 תקינות מתמטית ----------
function parseEq(html) { return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }

let addBad = 0, subNeg = 0, subOrder = 0, carry2 = 0, complete10 = 0, carry3 = 0;
for (let i = 0; i < N; i++) {
  let q = Q.generate(2, 'add', false);
  let m = parseEq(q.html).match(/(\d+)\s*\+\s*(\d+)/);
  if (m) {
    const a = +m[1], b = +m[2];
    if (a + b !== q.answer) addBad++;
    if ((a % 10) + (b % 10) > 10) carry2++;
    if ((a % 10) + (b % 10) === 10) complete10++;
  }
  q = Q.generate(3, 'add', false);
  m = parseEq(q.html).match(/(\d+)\s*\+\s*(\d+)/);
  if (m && (+m[1] % 10) + (+m[2] % 10) > 10) carry3++;

  q = Q.generate(1 + (i % 5), 'sub', false);
  m = parseEq(q.html).match(/(\d+)\s*−\s*(\d+)/);
  if (m) {
    const a = +m[1], b = +m[2];
    if (a - b !== q.answer) addBad++;
    if (a - b < 0) subNeg++;
    if (a < b) subOrder++;
  }
}
check('73', 'חיבור מדויק', addBad === 0, addBad + ' שגיאות');
check('74', 'אין חיסור שלילי', subNeg === 0);
check('75', 'בחיסור המחוסר גדול/שווה', subOrder === 0);
check('67', 'רמה 2 — אין חציית עשרת', carry2 === 0, carry2 + ' מקרים');
check('68', 'רמה 2 — יש השלמה ל-10', complete10 > 0);
check('70', 'רמה 3 — יש חציית עשרת', carry3 > 0);

// חיסור: האם קיים אי פעם 0 כתוצאה, ו-0 כמחסר (מקרי קצה 294/295/316)
let subZeroResult = false, subZeroSubtrahend = false, addZero = false;
for (let i = 0; i < N * 2; i++) {
  let q = Q.generate(1, 'sub', false);
  let m = parseEq(q.html).match(/(\d+)\s*−\s*(\d+)/);
  if (m) { if (+m[1] === +m[2]) subZeroResult = true; if (+m[2] === 0) subZeroSubtrahend = true; }
  q = Q.generate(1, 'add', false);
  m = parseEq(q.html).match(/(\d+)\s*\+\s*(\d+)/);
  if (m && (+m[1] === 0 || +m[2] === 0)) addZero = true;
}
check('294', 'קיים תרגיל חיסור שתוצאתו 0 (X−X)', subZeroResult);
check('316b', 'קיים תרגיל חיסור עם 0 (X−0)', subZeroSubtrahend);
check('295', 'קיים תרגיל חיבור עם 0 (X+0)', addZero);

// השלמת נעלם — שלושת המבנים
const shapes = { 'a+?=c': 0, '?+b=c': 0, 'a-?=c': 0 };
let missBad = 0;
for (let i = 0; i < N; i++) {
  const q = Q.generate(3, 'missing', false);
  const e = parseEq(q.html);
  let m;
  if ((m = e.match(/^(\d+)\s*\+\s*\?\s*=\s*(\d+)/))) { shapes['a+?=c']++; if (+m[1] + q.answer !== +m[2]) missBad++; }
  else if ((m = e.match(/^\?\s*\+\s*(\d+)\s*=\s*(\d+)/))) { shapes['?+b=c']++; if (q.answer + +m[1] !== +m[2]) missBad++; }
  else if ((m = e.match(/^(\d+)\s*−\s*\?\s*=\s*(\d+)/))) { shapes['a-?=c']++; if (+m[1] - q.answer !== +m[2]) missBad++; }
}
check('76', 'השלמת נעלם A+?=C', shapes['a+?=c'] > 0);
check('77', 'השלמת נעלם ?+B=C', shapes['?+b=c'] > 0);
check('78', 'השלמת נעלם A−?=C', shapes['a-?=c'] > 0);
check('76-78b', 'חשבון השלמת נעלם מדויק', missBad === 0, missBad + ' שגיאות');

// השוואה
let cmpExprNum = 0, cmpExprExpr = 0, cmpEq = 0, cmpBad = 0;
for (let i = 0; i < N; i++) {
  for (const lvl of [1, 3, 4, 5]) {
    const q = Q.generate(lvl, 'compare', false);
    const e = parseEq(q.html).replace(/\?/g, '?');
    const sides = e.split('?');
    const evalSide = s => { const p = s.match(/(\d+)\s*([+−])\s*(\d+)/); if (p) return p[2] === '+' ? +p[1] + +p[3] : +p[1] - +p[3]; const n = s.match(/\d+/); return n ? +n[0] : NaN; };
    const L = evalSide(sides[0]), Rv = evalSide(sides[1] || '');
    const expect = L > Rv ? '>' : L < Rv ? '<' : '=';
    if (!isNaN(L) && !isNaN(Rv) && expect !== q.answer) cmpBad++;
    const hasOpL = /[+−]/.test(sides[0]), hasOpR = /[+−]/.test(sides[1] || '');
    if (hasOpL && !hasOpR) cmpExprNum++;
    if (hasOpL && hasOpR) cmpExprExpr++;
    if (q.answer === '=') cmpEq++;
  }
}
check('79/80', 'השוואה — תרגיל מול מספר קיימת', cmpExprNum > 0);
check('81/335/340', 'השוואה — תרגיל מול תרגיל קיימת', cmpExprExpr > 0, 'נמצאו ' + cmpExprExpr);
check('296', 'השוואה — קיים מקרה של שוויון', cmpEq > 0);
check('79b', 'תשובת ההשוואה נכונה תמיד', cmpBad === 0, cmpBad + ' שגיאות');

// סדרות
const steps = new Set(); const blanks = new Set(); let seqBad = 0, seqDesc = 0, seqDescL1 = 0;
for (let i = 0; i < N; i++) {
  for (const lvl of [1, 2, 3, 4, 5]) {
    const q = Q.generate(lvl, 'sequence', false);
    const cells = [...q.html.matchAll(/<span(?: class="blank")?>([^<]*)<\/span>/g)].map(m => m[1]);
    const idx = cells.findIndex(c => c === '?');
    const nums = cells.map(c => c === '?' ? null : +c);
    let step = null;
    for (let k = 1; k < nums.length; k++) if (nums[k] !== null && nums[k-1] !== null) { step = nums[k] - nums[k-1]; break; }
    steps.add(step);
    if (step < 0) { seqDesc++; if (lvl === 1) seqDescL1++; }
    blanks.add(idx);
    const full = nums.map((n, k) => n === null ? q.answer : n);
    for (let k = 1; k < full.length; k++) if (full[k] - full[k - 1] !== step) seqBad++;
  }
}
check('82-86', 'סדרות — חוקיות עקבית ותשובה נכונה', seqBad === 0, seqBad + ' שגיאות');
check('87', 'קיימות סדרות יורדות', seqDesc > 0);
check('318', 'רמה 1 — קיימת סדרה יורדת', seqDescL1 > 0, 'נמצאו ' + seqDescL1);
check('88', 'הנעלם מופיע גם בהתחלה/באמצע', blanks.size >= 3 && Math.min(...blanks) <= 1,
  'מיקומי נעלם: ' + [...blanks].sort().join(','));

// ספירה
let countGroup = true;
for (let i = 0; i < 500; i++) {
  const q = Q.generate(4, 'count', false);
  const n = q.answer;
  if (n > 10 && !/tenframe|bundle/.test(q.html)) countGroup = false;
}
check('90', 'ספירה מעל 10 מסודרת בעשרות', countGroup);

// בעיות מילוליות
let wordLong = 0, wordBadNum = 0;
for (let i = 0; i < N; i++) {
  const q = Q.generate(2, 'word', false);
  const sentences = (q.text.match(/[.?]/g) || []).length;
  if (sentences > 3 || q.text.length > 120) wordLong++;
  const nums = (q.text.match(/\d+/g) || []).map(Number);
  if (nums.some(n => n > 20)) wordBadNum++;
}
check('91', 'בעיות מילוליות קצרות', wordLong === 0, wordLong + ' ארוכות');
check('92', 'מספרים בבעיה תואמים לרמה', wordBadNum === 0, wordBadNum + ' חריגות');

// ---------- 6.1 אפשרויות תשובה ----------
let dup = 0, missingAns = 0, notFour = 0, posCount = [0, 0, 0, 0];
for (let i = 0; i < N; i++) {
  const lvl = 1 + (i % 5);
  const types = Q.typesForLevel(lvl);
  const q = Q.generate(lvl, types[i % types.length], false);
  if (q.input !== 'choices') continue;
  const vs = q.choices.map(c => c.v);
  if (new Set(vs).size !== vs.length) dup++;
  const at = vs.indexOf(q.answer);
  if (at < 0) missingAns++; else if (at < 4) posCount[at]++;
  if (q.type !== 'compare' && vs.length !== 4) notFour++;
}
check('135', '4 אפשרויות בתרגילים רגילים', notFour === 0, notFour + ' חריגים');
check('136', 'התשובה הנכונה קיימת', missingAns === 0);
check('138', 'אין מסיחים כפולים', dup === 0);
check('139', 'מיקום התשובה הנכונה מפוזר', posCount.every(c => c > 0), posCount.join('/'));

// מסיחים סבירים (קרובים לתשובה)
let farDistractor = 0;
for (let i = 0; i < N; i++) {
  const q = Q.generate(3, 'add', false);
  const spread = Math.max(...q.choices.map(c => Math.abs(c.v - q.answer)));
  if (spread > 15) farDistractor++;
}
check('137', 'מסיחים קרובים לתשובה', farDistractor === 0, farDistractor + ' רחוקים');

// ---------- 5.3 דיוק הרמזים ----------
let hintBad = 0;
for (let i = 0; i < N; i++) {
  const q = Q.generate(2, 'add', true);
  const m = parseEq(q.html).match(/(\d+)\s*\+\s*(\d+)/);
  if (!m) continue;
  const items = (q.html.match(/class="item/g) || []).length;
  if (items && items !== +m[1] + +m[2]) hintBad++;
}
check('130', 'ההמחשה תואמת 1:1 למספרים', hintBad === 0, hintBad + ' אי-התאמות');

let jumpBad = 0;
for (let i = 0; i < N; i++) {
  const q = Q.generate(5, 'add', true);
  const lines = (q.hintHtml.match(/(\d+) \+ (\d+) = (\d+)/g) || []);
  for (const l of lines) { const p = l.match(/(\d+) \+ (\d+) = (\d+)/); if (+p[1] + +p[2] !== +p[3]) jumpBad++; }
  const eq = parseEq(q.html).match(/(\d+)\s*\+\s*(\d+)/);
  if (eq && lines.length) {
    const last = lines[lines.length - 1].match(/= (\d+)/)[1];
    if (+last !== q.answer) jumpBad++;
  }
}
check('131', 'רמז פירוק לעשרות מגיע לתשובה הנכונה', jumpBad === 0, jumpBad + ' שגיאות');

// ---------- 7.2 כוכבים ----------
require(R + 'rewards.js');
const Rw = MG.Rewards;
check('165', '8/8 → 3 כוכבים', Rw.starsFor(8, 8) === 3);
check('166', '7/8 → 2 כוכבים', Rw.starsFor(7, 8) === 2, 'קיבלנו ' + Rw.starsFor(7, 8));
check('167', '6/8 → 2 כוכבים', Rw.starsFor(6, 8) === 2);
check('168', '5/8 → כוכב אחד', Rw.starsFor(5, 8) === 1, 'קיבלנו ' + Rw.starsFor(5, 8));
check('169', '0/8 → כוכב אחד לפחות', Rw.starsFor(0, 8) >= 1);

// ---------- ספי עולמות ----------
const need = {}; Rw.WORLDS.forEach(w => need[w.id] = w.need);
check('47-54', 'ספי פתיחת עולמות 0/9/24/42/63',
  need.meadow === 0 && need.ocean === 9 && need.space === 24 && need.candy === 42 && need.jungle === 63,
  JSON.stringify(need));
check('39', 'חמישה עולמות בסדר הנכון',
  Rw.WORLDS.map(w => w.id).join() === 'meadow,ocean,space,candy,jungle');
check('199', '5 משימות להשלמת עולם', Rw.MISSIONS_PER_WORLD === 5);
check('57', 'משימה רגילה = 8 תרגילים', Rw.TASKS_PER_MISSION === 8);
check('58', 'אתגר הכוכב = 4 תרגילים', Rw.TASKS_PER_BONUS === 4);
check('191', '20 מדבקות', Rw.STICKERS.length === 20);
check('205', '15 מדליות', Rw.MEDALS.length === 15);

// ---------- 14: האם כל סוגי התרגילים שבמסמך באמת מיוצרים בכל רמה ----------
function sample(level, type, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const q = Q.generate(level, type, false);
    const txt = q.html.replace(/<[^>]+>/g, ' ');
    out.push({ q, txt, add: txt.match(/(\d+)\s*\+\s*(\d+)/), sub: txt.match(/(\d+)\s*−\s*(\d+)/) });
  }
  return out;
}
const S1add = sample(1, 'add', 4000), S1sub = sample(1, 'sub', 4000);
check('315', 'רמה 1 — חיבור בתחום 10 כולל אפסים ותוצאה 10',
  S1add.some(x => x.add && +x.add[1] + +x.add[2] === 10) && S1add.some(x => x.add && (+x.add[1] === 0 || +x.add[2] === 0)));
check('316', 'רמה 1 — חיסור כולל X−X ו-X−0',
  S1sub.some(x => x.sub && +x.sub[1] === +x.sub[2]) && S1sub.some(x => x.sub && +x.sub[2] === 0));
check('317', 'רמה 1 — השוואה כולל שוויון',
  sample(1, 'compare', 2000).some(x => x.q.answer === '='));
check('319', 'רמה 1 — ספירה בתחום 10',
  sample(1, 'count', 500).every(x => x.q.answer >= 1 && x.q.answer <= 10));
check('320', 'רמה 1 — תרגיל חזותי בתחום',
  sample(1, 'visual', 500).every(x => x.q.answer >= 0 && x.q.answer <= 10));

const S2add = sample(2, 'add', 4000);
check('321', 'רמה 2 — חיבור דו-ספרתי בלי חצייה (למשל 12+3)',
  S2add.some(x => x.add && +x.add[1] >= 10 && +x.add[1] + +x.add[2] <= 20));
check('322', 'רמה 2 — חיסור בתחום 20',
  sample(2, 'sub', 2000).every(x => !x.sub || (+x.sub[1] <= 20 && +x.sub[1] - +x.sub[2] >= 0)));
check('323', 'רמה 2 — שלושת מבני ההשלמה קיימים',
  new Set(sample(2, 'missing', 2000).map(x => x.txt.trim().replace(/\d+/g, 'N').replace(/\s+/g, ' '))).size >= 3);
check('325/326', 'רמה 2 — בעיות מילוליות חיבור וחיסור',
  sample(2, 'word', 2000).some(x => /קיבל/.test(x.q.text)) && sample(2, 'word', 2000).some(x => /נתן|עפו|נשאר/.test(x.q.text)));

const S3add = sample(3, 'add', 4000), S3sub = sample(3, 'sub', 4000);
check('327', 'רמה 3 — חיבור עם חציית עשרת (7+5)',
  S3add.some(x => x.add && (+x.add[1] % 10) + (+x.add[2] % 10) > 10));
check('328', 'רמה 3 — חיסור עם פריטה (12−5)',
  S3sub.some(x => x.sub && (+x.sub[1] % 10) < (+x.sub[2] % 10)));
check('330/331', 'רמה 3 — השוואת תרגיל למספר',
  sample(3, 'compare', 2000).some(x => /[+−]/.test(x.txt.split('?')[0])));

const S4add = sample(4, 'add', 4000);
check('332', 'רמה 4 — חיבור בלי חצייה (23+12)',
  S4add.some(x => x.add && +x.add[1] >= 20 && (+x.add[1] % 10) + (+x.add[2] % 10) <= 10));
check('333', 'רמה 4 — חיבור עם חצייה (27+15)',
  S4add.some(x => x.add && +x.add[1] >= 20 && (+x.add[1] % 10) + (+x.add[2] % 10) > 10));
check('334', 'רמה 4 — חיסור דו-ספרתי',
  sample(4, 'sub', 2000).some(x => x.sub && +x.sub[1] >= 30));
check('336', 'רמה 4 — סדרה בקפיצות של 10',
  sample(4, 'sequence', 2000).some(x => { const n = x.txt.match(/\d+/g).map(Number); return n.length >= 2 && Math.abs(n[1] - n[0]) === 10; }));

const S5add = sample(5, 'add', 4000), S5sub = sample(5, 'sub', 4000);
check('337', 'רמה 5 — חיבור עשרות שלמות (50+40)',
  S5add.some(x => x.add && +x.add[1] % 10 === 0 && +x.add[2] % 10 === 0 && +x.add[1] >= 30));
check('338', 'רמה 5 — חיבור מורכב עד 100 (47+25)',
  S5add.some(x => x.add && +x.add[1] + +x.add[2] > 60 && (+x.add[1] % 10) + (+x.add[2] % 10) > 10));
check('339', 'רמה 5 — חיסור מורכב (90−44)',
  S5sub.some(x => x.sub && +x.sub[1] >= 70 && +x.sub[2] >= 20));
check('340', 'רמה 5 — השוואה בין שני תרגילים',
  sample(5, 'compare', 3000).some(x => { const p = x.txt.split('?'); return /[+−]/.test(p[0]) && /[+−]/.test(p[1] || ''); }));
check('341', 'רמה 5 — בעיה מילולית עד 100',
  sample(5, 'word', 2000).some(x => (x.q.text.match(/\d+/g) || []).some(n => +n > 40)));

// 89: התאמה מוחלטת בין הציור לתשובה בתרגיל חזותי
let visualBad = 0;
for (let i = 0; i < 3000; i++) {
  const q = Q.generate(1 + (i % 3), 'visual', false);
  const solid = (q.html.match(/class="item"/g) || []).length;
  const gone = (q.html.match(/class="item gone"/g) || []).length;
  const plus = /class="op">\+</.test(q.html);
  if (plus) { if (solid !== q.answer) visualBad++; }
  else if (solid !== q.answer) visualBad++;
}
check('89', 'תרגיל חזותי — הציור תואם בדיוק לתשובה', visualBad === 0, visualBad + ' אי-התאמות');

// 93: לכל בעיה מילולית יש שאלה ברורה בסוף
let noQuestion = 0;
for (let i = 0; i < 2000; i++) {
  const q = Q.generate(1 + (i % 4) + 1, 'word', false);
  if (!/\?\s*$/.test(q.text.trim())) noQuestion++;
}
check('93', 'בעיה מילולית מסתיימת בשאלה', noQuestion === 0, noQuestion + ' בלי סימן שאלה');


// ---------- נתיב כפל וחילוק ----------
const MT = Q.STRANDS.mult.types;
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
check('M1', 'חמשת סוגי הכפל רשומים בנתיב', ['mult', 'div', 'mword', 'brackets', 'divis'].every(t => MT.includes(t)), MT.join());
check('M2', 'לכל סוג יש כרטיס הסבר ותווית', MT.every(t => Q.HOW_TO[t] && Q.TYPE_LABELS[t]));
check('M3', 'strandOf מפריד בין הליבה לכפל', Q.strandOf('add') === 'core' && Q.strandOf('div') === 'mult' && Q.strandOf('nope') === 'core');
check('M4', 'levelFor מחזיר את השלב של הנתיב', Q.levelFor('mult', { core: 5, mult: 3 }) === 3 && Q.levelFor('add', { core: 5, mult: 3 }) === 5 && Q.levelFor('mult', { core: 5 }) === 1);

const mBad = {};
const mfail = (k, info) => { (mBad[k] = mBad[k] || []).push(info); };
for (let st = 1; st <= 6; st++) for (const t of MT) for (let i = 0; i < 800; i++) {
  const hint = i % 5 === 0, key = t + '@' + st;
  const q = Q.generate(st, t, hint);
  if (q.type !== t) mfail('type ' + key, q.type);
  if (q.input === 'choices') {
    const vs = q.choices.map(c => c.v);
    if (vs.length !== 4) mfail('אפשרויות ' + key, vs.length);
    if (new Set(vs).size !== vs.length) mfail('כפילות ' + key, vs.join());
    if (!vs.includes(q.answer)) mfail('התשובה חסרה ' + key, vs.join() + '/' + q.answer);
    if (vs.some(v => typeof v === 'number' && v < 0)) mfail('שלילי ' + key, vs.join());
  } else if (q.input === 'pad') {
    if (!(q.answer >= 0 && q.answer <= 999)) mfail('pad ' + key, q.answer);
  } else mfail('input ' + key, q.input);
  for (const f of ['spoken', 'hintSpoken', 'explainSpoken']) {
    if (!q[f]) mfail('ללא הקראה ' + f + ' ' + key, '');
    else if (/\d/.test(q[f])) mfail('ספרה בהקראה ' + f + ' ' + key, q[f]);
  }
  // נכונות: התרגיל המפורש בהסבר חייב להתאים לתשובה
  const ex = plain(q.explainHtml);
  let m;
  if (t === 'mult' || t === 'mword') {
    m = ex.match(/(\d+) × (\d+) = (\d+)/);
    if (m && +m[1] * +m[2] !== +m[3]) mfail('כפל שגוי ' + key, ex);
    if (t === 'mult' && m && !/[?]/.test(plain(q.html)) && +m[3] !== q.answer) mfail('כפל מול תשובה ' + key, ex + '/' + q.answer);
  }
  if (t === 'div') {
    m = ex.match(/(\d+) : (\d+) = (\d+)/);
    if (m && (+m[2] === 0 || +m[1] % +m[2] !== 0 || +m[1] / +m[2] !== +m[3])) mfail('חילוק שגוי ' + key, ex);
  }
  if (t === 'brackets') {
    m = ex.match(/^(.*?) = (\d+)/);
    const v = m && Function('return ' + m[1].replace(/×/g, '*').replace(/−/g, '-'))();
    if (!m || v !== +m[2] || v !== q.answer) mfail('סוגריים ' + key, ex);
    if (!/\(/.test(plain(q.html))) mfail('בלי סוגריים ' + key, q.html);
  }
  if (t === 'divis') {
    const d = +q.text.match(/ב-(\d+)/)[1];
    if (q.answer % d !== 0) mfail('התחלקות ' + key, q.text + q.answer);
    if (q.choices.filter(c => c.v % d === 0).length !== 1) mfail('יותר ממתחלק אחד ' + key, q.choices.map(c => c.v).join());
  }
  const nums = (plain(q.html) + ' ' + (q.text || '')).match(/\d+/g) || [];
  if (Math.max(0, ...nums.map(Number)) > 100) mfail('מעל 100 ' + key, nums.join());
}
check('M5', 'כל תרגילי הכפל והחילוק תקינים (שלבים 1-6)', Object.keys(mBad).length === 0,
  JSON.stringify(Object.fromEntries(Object.entries(mBad).slice(0, 4).map(([k, v]) => [k, [v.length, v[0]]]))));

// המערך המצויר תמיד משקף את המכפלה האמיתית, ולעולם אינו מטעה
let arrayBad = 0, arrayChecked = 0;
for (let i = 0; i < 6000; i++) {
  const q = Q.generate(1 + (i % 6), 'mult', i % 3 === 0), grid = q.html.match(/class="array[^>]*>([\s\S]*?)<\/div>/);
  if (!grid) continue;
  const cells = (grid[1].match(/<span>/g) || []).length;
  const m = plain(q.explainHtml).match(/(\d+) × (\d+) = (\d+)/);
  arrayChecked++;
  if (!m || cells !== +m[3]) arrayBad++;
}
check('M5b', 'מערך הכפל מכיל בדיוק את מספר הפריטים של המכפלה', arrayChecked > 500 && arrayBad === 0, arrayChecked + ' נבדקו, ' + arrayBad + ' לא תואמים');

// התקדמות לפי שלב: מה מופיע ומה לא
function productsAt(st, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const q = Q.generate(st, 'mult', false), m = plain(q.html).match(/^(\d+) × (\d+) = \?/);
    if (m) out.push([+m[1], +m[2]]);
  }
  return out;
}
const s1 = productsAt(1, 2000);
check('M6', 'שלב 1 — רק לוחות 2 ו-10 (ועוד 0 ו-1)', s1.length > 0 && s1.every(([a, b]) => [a, b].some(x => x === 2 || x === 10)), 'נמצאו ' + s1.filter(([a, b]) => ![a, b].some(x => x === 2 || x === 10)).slice(0, 3));
check('M7', 'שלב 1 — כולל כפל באפס ובאחד', s1.some(([a, b]) => a === 0 || b === 0) && s1.some(([a, b]) => a === 1 || b === 1));
const s4 = productsAt(4, 3000);
check('M8', 'שלב 4 — עד 6×6 (או לוחות 2, 5, 10)', s4.every(([a, b]) => (a <= 6 && b <= 6) || [a, b].some(x => [2, 5, 10].includes(x))), 'חורג: ' + s4.filter(([a, b]) => !((a <= 6 && b <= 6) || [a, b].some(x => [2, 5, 10].includes(x)))).slice(0, 3));
const s5 = productsAt(5, 3000);
check('M9', 'שלב 5 — מגיע לגורמים 7 עד 10', s5.some(([a, b]) => Math.max(a, b) >= 8) && s5.some(([a, b]) => a * b === 100 || a * b === 81));
check('M10', 'שלב 3 — מופיעים לוחות 3 ו-4', productsAt(3, 3000).some(([a, b]) => [a, b].some(x => x === 3)) && productsAt(3, 3000).some(([a, b]) => [a, b].some(x => x === 4)));

check('M11', 'שלב 1 — אין מקלדת מספרים', Array.from({ length: 800 }, () => Q.generate(1, 'mult', false)).every(q => q.input === 'choices'));
check('M12', 'שלב 5 — לפעמים מקלידים', Array.from({ length: 800 }, () => Q.generate(5, 'mult', false)).some(q => q.input === 'pad'));
check('M13', 'במצב רמז לא מקלידים', Array.from({ length: 800 }, () => Q.generate(6, 'mult', true)).every(q => q.input === 'choices'));
check('M14', 'חילוק — אף פעם לא בלי שארית ולא ב-0', Array.from({ length: 3000 }, () => plain(Q.generate(1 + Math.floor(Math.random() * 6), 'div', false).explainHtml)).every(t => { const m = t.match(/(\d+) : (\d+) = (\d+)/); return !m || (+m[2] > 0 && +m[1] % +m[2] === 0); }));
check('M15', 'סימן החילוק הוא נקודתיים, ולא ÷', Array.from({ length: 400 }, () => Q.generate(3, 'div', false)).every(q => !/÷/.test(q.html + q.explainHtml) && / : |class="div"/.test(q.html)));
check('M16', 'חילוק מוקרא "חלקי" וסוגריים "בסוגריים"', Q.generate(2, 'div', false).spoken.includes('חלקי') &&
  Array.from({ length: 50 }, () => Q.generate(6, 'brackets', false)).every(q => q.spoken.includes('בסוגריים')));
check('M17', 'הסבר מוקרא כולל את שורות הפתרון (לא רק את המשפט הפותח)', Array.from({ length: 400 }, () => Q.generate(6, 'mult', true).explainSpoken).some(t => /אפשר לפרק/.test(t) && (t.match(/שווה/g) || []).length >= 3));

// בעיות מילוליות: התאמת מין לשם העצם
const CFEM = ['קופסאות', 'שקיות', 'צלחות', 'עוגיות', 'ביצים'];
let genderBad = 0, genderChecked = 0;
for (let i = 0; i < 3000; i++) {
  const q = Q.generate(4, 'mword', false);
  // ספרה לפני שם עצם נקבי חייבת להיות בצורת נקבה ("שלוש עוגיות", לא "שלושה עוגיות").
  // "עשרה" אינה ברשימה: היא גם סוף של "חמש עשרה", שהיא צורת הנקבה הנכונה.
  const mm = q.spoken.match(/(שלושה|ארבעה|חמישה|שישה|שבעה|תשעה|שני) (קופסאות|שקיות|צלחות|עוגיות|ביצים)/);
  if (CFEM.some(n => q.spoken.includes(n))) genderChecked++;
  if (mm) genderBad++;
}
check('M18', 'בעיות כפל — מין תקין לפני שם עצם נקבי', genderChecked > 200 && genderBad === 0, genderChecked + ' נבדקו, ' + genderBad + ' שגויים');
check('M19', 'בעיות כפל מסתיימות בשאלה', Array.from({ length: 1000 }, () => Q.generate(4, 'mword', false)).every(q => /\?\s*$/.test(q.text.trim())));

// ---------- תכנון משימה לפי נתיבים ----------
const countMult = (plan) => plan.filter(t => Q.strandOf(t) === 'mult').length;
let planOk = true, planInfo = '';
for (let i = 0; i < 300; i++) {
  const none = Q.missionPlan(2, 8), two = Q.missionPlan(3, 8, { open: ['mult'], stages: { mult: 2 } }),
        bonus = Q.missionPlan(3, 4, { open: ['mult'], stages: { mult: 2 } });
  if (none.length !== 8 || countMult(none) !== 0) { planOk = false; planInfo = 'ליבה בלבד: ' + none; }
  if (two.length !== 8 || countMult(two) !== 3) { planOk = false; planInfo = 'משימה רגילה: ' + two; }
  if (bonus.length !== 4 || countMult(bonus) !== 2) { planOk = false; planInfo = 'אתגר: ' + bonus; }
  if (!two.filter(t => Q.strandOf(t) === 'mult').every(t => Q.typesForStage('mult', 2).includes(t))) { planOk = false; planInfo = 'סוג שלא נפתח בשלב: ' + two; }
}
check('P1', 'משימה: 8 תרגילים, 3 מהם כפל וחילוק כשהנתיב פתוח, אפס כשסגור', planOk, planInfo);
check('P2', 'משימה קצרה מאוד נשארת עם תרגיל ליבה אחד', Q.missionPlan(3, 1, { open: ['mult'], stages: { mult: 1 } }).length === 1 &&
  Q.strandOf(Q.missionPlan(3, 1, { open: ['mult'], stages: { mult: 1 } })[0]) === 'core');
check('P3', 'שלב 1 מכיל כפל בלבד', Q.typesForStage('mult', 1).join() === 'mult');
check('P4', 'שלב 6 מכיל סוגריים ושלב 3 לא', Q.typesForStage('mult', 6).includes('brackets') && !Q.typesForStage('mult', 3).includes('brackets'));
check('P5', 'הנתיב נפתח ברמה 3 או בבחירת ההורה', !Q.isStrandOpen('mult', 2, {}) && Q.isStrandOpen('mult', 3, {}) && Q.isStrandOpen('mult', 1, { mult: true }) && !Q.isStrandOpen('core', 5, {}));


// ---------- נתיב מספרים וערך מקום ----------
const PT = Q.STRANDS.place.types;
check('V1', 'שמונת סוגי ערך המקום רשומים', ['place', 'words', 'chart', 'line', 'parity', 'pseq', 'pcompare', 'neighbors'].every(t => PT.includes(t)), PT.join());
check('V2', 'לכל סוג יש כרטיס הסבר ותווית', PT.every(t => Q.HOW_TO[t] && Q.TYPE_LABELS[t]));
check('V3', 'הנתיב נפתח ברמה 5', !Q.isStrandOpen('place', 4, {}) && Q.isStrandOpen('place', 5, {}) && Q.isStrandOpen('place', 1, { place: true }));
check('V4', 'שלב 1 ללא לוח המאה, מילים והשוואה; שלב 3 עם השוואה',
  !['chart', 'words', 'line', 'pcompare'].some(t => Q.typesForStage('place', 1).includes(t)) &&
  Q.typesForStage('place', 2).includes('chart') && !Q.typesForStage('place', 2).includes('pcompare') && Q.typesForStage('place', 3).includes('pcompare'));

// מילות מספר עד 1000
const NW = [[100, 'מאה'], [101, 'מאה ואחת'], [110, 'מאה ועשר'], [115, 'מאה וחמש עשרה'], [120, 'מאה ועשרים'], [123, 'מאה עשרים ושלוש'],
  [200, 'מאתיים'], [202, 'מאתיים ושתיים'], [300, 'שלוש מאות'], [347, 'שלוש מאות ארבעים ושבע'], [409, 'ארבע מאות ותשע'],
  [550, 'חמש מאות וחמישים'], [999, 'תשע מאות תשעים ותשע'], [1000, 'אלף']];
check('V5', 'מילות מספר עד 1000', NW.every(([n, w]) => Q.numWord(n) === w), NW.filter(([n, w]) => Q.numWord(n) !== w).map(([n]) => n + '=' + Q.numWord(n)).join());
check('V6', 'מין זכר ונקבה במאות', Q.numWord(347, 'm') === 'שלוש מאות ארבעים ושבעה' && Q.numWord(105, 'm') === 'מאה וחמישה' && Q.numWord(115, 'm') === 'מאה וחמישה עשר');
check('V7', 'מעל 1000 נשאר כספרה', Q.numWord(1001) === '1001' && Q.numWord(-1) === '-1');

const vBad = {}, vfail = (k, i) => { (vBad[k] = vBad[k] || []).push(i); };
const nums = (t) => (t.match(/\d+/g) || []).map(Number);
for (let st = 1; st <= 4; st++) for (const t of PT) for (let i = 0; i < 700; i++) {
  const key = t + '@' + st, q = Q.generate(st, t, i % 4 === 0);
  if (q.type !== t) vfail('type ' + key, q.type);
  const vs = q.choices.map(c => c.v), signs = vs.includes('>');
  if (vs.length !== (signs ? 3 : 4)) vfail('אפשרויות ' + key, vs.join());
  if (new Set(vs).size !== vs.length) vfail('כפילות ' + key, vs.join());
  if (!vs.includes(q.answer)) vfail('התשובה חסרה ' + key, vs.join() + '/' + q.answer);
  if (vs.some(v => typeof v === 'number' && (v < 0 || v > 1000))) vfail('טווח ' + key, vs.join());
  for (const f of ['spoken', 'hintSpoken', 'explainSpoken']) {
    if (!q[f]) vfail('ללא הקראה ' + f + ' ' + key, ''); else if (/\d/.test(q[f])) vfail('ספרה בהקראה ' + f + ' ' + key, q[f]);
  }
  const txt = plain(q.html), a = q.answer;
  if (t === 'words') { if (Q.numWord(a) !== txt) vfail('מילים ' + key, txt + '/' + a); }
  if (t === 'parity') {
    const even = /^איזה מספר זוגי/.test(q.text);
    if ((a % 2 === 0) !== even || vs.filter(v => (v % 2 === 0) === even).length !== 1) vfail('זוגיות ' + key, q.text + vs.join());
  }
  if (t === 'neighbors') {
    let m;
    if ((m = q.text.match(/(גדול|קטן) ב-(\d+) מ-(\d+)/))) { if (a !== (m[1] === 'גדול' ? +m[3] + +m[2] : +m[3] - +m[2])) vfail('שכנים ' + key, q.text + '/' + a); }
    else if ((m = q.text.match(/בין (\d+) ל-(\d+)/))) { if (!(+m[2] - +m[1] === 2 && a === +m[1] + 1)) vfail('בין ' + key, q.text + '/' + a); }
    else vfail('ניסוח ' + key, q.text);
  }
  if (t === 'pcompare') {
    if (signs) {
      const m = txt.match(/^(\d+) \? (\d+)$/), x = +m[1], y = +m[2];
      if (a !== (x > y ? '>' : x < y ? '<' : '=')) vfail('סימן ' + key, txt + '/' + a);
    } else {
      const big = /הגדול/.test(q.text);
      if (a !== (big ? Math.max(...vs) : Math.min(...vs))) vfail('קיצון ' + key, q.text + vs.join());
    }
  }
  if (t === 'pseq') {
    const seqNums = [...q.explainHtml.matchAll(/<span[^>]*>(\d+)<\/span>/g)].map(x => +x[1]);
    const hit = q.explainHtml.match(/<span class="hit">(\d+)<\/span>/);
    const diffs = new Set(seqNums.slice(1).map((v, i) => v - seqNums[i]));
    if (seqNums.length !== 5 || diffs.size !== 1 || !hit || +hit[1] !== a || seqNums.some(v => v < 0 || v > 1000)) vfail('סדרה ' + key, seqNums.join());
  }
  if (t === 'line') {
    const ticks = [...q.html.matchAll(/left:([\d.]+)%"><i><\/i><em>([^<]*)<\/em>/g)].map(x => [+x[1], x[2]]);
    const lab = ticks.filter(([, l]) => /^\d+$/.test(l)), mark = ticks.find(([, l]) => l === '?');
    const lo = +lab[0][1], hi = +lab[lab.length - 1][1];
    if (!mark || Math.abs(lo + (mark[0] / 100) * (hi - lo) - a) > 0.001 || lab[0][0] !== 0 || lab[lab.length - 1][0] !== 100) vfail('ישר ' + key, JSON.stringify([lo, hi, mark, a]));
  }
  if (t === 'chart') {
    if (/<table/.test(q.html)) {
      const rows = [...q.html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(c => c[1]));
      let base = null, ok2 = true, blank = null;
      rows.forEach((r, ri) => r.forEach((c, ci) => { if (c === '?') blank = [ri, ci]; else { const b = +c - ri * 10 - ci; if (base === null) base = b; else if (b !== base) ok2 = false; } }));
      if (!ok2 || !blank || base + blank[0] * 10 + blank[1] !== a) vfail('לוח ' + key, JSON.stringify(rows) + '/' + a);
    } else {
      const m = q.text.match(/ב-(\d+) וזזים: (\d+) למטה ו-(\d+) ימינה/);
      if (!m || +m[1] + 10 * +m[2] + +m[3] !== a || a > 100) vfail('תנועה ' + key, q.text + '/' + a);
    }
  }
  if (t === 'place') {
    const hi = q.html.match(/class="equation bignum">(.*)<\/div>/);
    if (hi) {                                          // ערך הספרה המסומנת
      const str = hi[1].replace(/<[^>]+>/g, ''), idx = hi[1].replace(/<span class="hi">/, '\u0001').replace(/<[^>]+>/g, '').indexOf('\u0001');
      if (+str[idx] * Math.pow(10, str.length - 1 - idx) !== a) vfail('ספרה מסומנת ' + key, hi[1] + '/' + a);
    } else if (/^\d+ = /.test(txt)) {                  // השלמת פירוק
      const m = txt.match(/^(\d+) = (.*)$/), parts = m[2].split(' + '), total = +m[1];
      const sum = parts.reduce((x, p2) => x + (p2 === '?' ? a : +p2), 0);
      if (sum !== total) vfail('פירוק ' + key, txt + '/' + a);
    } else {                                           // הרכבה: מאות, עשרות, יחידות
      const ex = plain(q.explainHtml).match(/^([\d +]+) = (\d+)/);
      if (!ex || ex[1].split('+').reduce((x, y) => x + +y, 0) !== +ex[2] || +ex[2] !== a) vfail('הרכבה ' + key, plain(q.explainHtml).slice(0, 50) + '/' + a);
    }
  }
}
check('V8', 'כל תרגילי ערך המקום תקינים (שלבים 1-4)', Object.keys(vBad).length === 0,
  JSON.stringify(Object.fromEntries(Object.entries(vBad).slice(0, 4).map(([k, v]) => [k, [v.length, v[0]]]))));
check('V9', 'שלב 1 נשאר עד 100 ושלב 3 מגיע ל-3 ספרות', (() => {
  const mx = (st) => Math.max(...Array.from({ length: 1500 }, () => { const q = Q.generate(st, pick(['place', 'pseq', 'neighbors', 'parity']), false); return Math.max(...nums(plain(q.html) + ' ' + (q.text || ''))); }));
  return mx(1) <= 100 && mx(3) >= 500;
})());
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
check('V10', 'בשלב 4 יש מספרים עם אפס באמצע או בסוף (שומר מקום)', Array.from({ length: 3000 }, () => Q.generate(4, 'words', false).answer).some(n => n % 100 !== 0 && (Math.floor(n / 10) % 10 === 0 || n % 10 === 0)));

// תכנון משימה כשכל הנתיבים פתוחים
{
  const full = Q.missionPlan(5, 8, { open: ['mult', 'place'], stages: { mult: 2, place: 2 } });
  const cnt = (strand) => full.filter(t => Q.strandOf(t) === strand).length;
  check('V11', 'משימה עם שני נתיבים: 4 ליבה, 3 כפל, 1 ערך מקום', full.length === 8 && cnt('core') === 4 && cnt('mult') === 3 && cnt('place') === 1, full.join());
  const one = Q.missionPlan(5, 1, { open: ['mult', 'place'], stages: {} });
  check('V12', 'משימה של תרגיל אחד נשארת בליבה', one.length === 1 && Q.strandOf(one[0]) === 'core', one.join());
  const bonus = Q.missionPlan(5, 4, { open: ['mult', 'place'], stages: {} });
  check('V13', 'אתגר הכוכב עם שני נתיבים: 4 תרגילים ולפחות אחד בליבה', bonus.length === 4 && bonus.some(t => Q.strandOf(t) === 'core'), bonus.join());
}


// ---------- שלב 3: חיבור וחיסור עמוק (רמות 6-8) ----------
const ev = (t) => Function('return ' + t.replace(/×/g, '*').replace(/−/g, '-').replace(/:/g, '/'))();
check('C1', 'הליבה מגיעה עד רמה 8', Q.STRANDS.core.max === 8);
check('C2', 'סוגי הליבה החדשים נפתחים לפי רמה', ['vertical', 'tf', 'inverse', 'word2'].every(t => Q.typesForLevel(6).includes(t) && !Q.typesForLevel(5).includes(t)) &&
  Q.typesForLevel(7).includes('estimate') && !Q.typesForLevel(6).includes('estimate'));
check('C3', 'כל סוג חדש רשום עם הסבר ותווית', ['vertical', 'tf', 'estimate', 'inverse', 'word2'].every(t => Q.HOW_TO[t] && Q.TYPE_LABELS[t]));
check('C4', 'טיפוס חדש שייך לליבה', Q.strandOf('vertical') === 'core' && Q.strandOf('word2') === 'core');

// חיבור וחיסור ברמות 6-8
{
  const cb = {}, cf = (k, i) => { (cb[k] = cb[k] || []).push(i); };
  let carry6 = 0, borrow6 = 0, over100at7 = false, round7 = false, tens8 = false, big8 = false, n6 = 0;
  for (let lv = 6; lv <= 8; lv++) for (let i = 0; i < 1500; i++) {
    for (const t of ['add', 'sub']) {
      const q = Q.generate(lv, t, i % 5 === 0), m = plain(q.html).match(/^(\d+) [+−] (\d+) = \?/);
      if (!m) { cf('פורמט ' + t + lv, plain(q.html)); continue; }
      const a = +m[1], b = +m[2], want = t === 'add' ? a + b : a - b;
      if (want !== q.answer) cf('תוצאה ' + t + lv, a + ' ' + t + ' ' + b);
      if (want < 0 || want > 1000 || a > 1000 || b > 1000) cf('טווח ' + t + lv, a + ',' + b);
      const vs = q.choices.map(c => c.v);
      if (vs.length !== 4 || new Set(vs).size !== 4 || !vs.includes(q.answer) || vs.some(v => v < 0 || v > 1000)) cf('אפשרויות ' + t + lv, vs.join());
      if (/\d/.test(q.spoken + q.hintSpoken + q.explainSpoken)) cf('ספרה בהקראה ' + t + lv, q.spoken + '|' + q.hintSpoken);
      if (/class="(tenframe|frames|qty-bundles)/.test(q.html + q.hintHtml)) cf('ציור במספר גדול ' + t + lv, '');
      if (lv === 6) { n6++; if (a > 100 || b < 11) cf('רמה 6 טווח ' + t, a + ',' + b); if (t === 'add' && (a % 10) + (b % 10) >= 10) carry6++; if (t === 'sub' && (a % 10) < (b % 10)) borrow6++; }
      if (lv === 7 && t === 'add' && a + b > 100) over100at7 = true;
      if (lv === 7 && t === 'add' && a % 10 === 0 && (b % 10 === 0)) round7 = true;
      if (lv === 8 && t === 'add' && a >= 100 && b < 100) tens8 = true;
      if (lv === 8 && t === 'sub' && a >= 100) big8 = true;
    }
  }
  check('C5', 'חיבור וחיסור ברמות 6-8 תקינים', Object.keys(cb).length === 0, JSON.stringify(Object.fromEntries(Object.entries(cb).slice(0, 3).map(([k, v]) => [k, [v.length, v[0]]]))));
  check('C6', 'רמה 6: כל חיבור עם חציית עשרת וכל חיסור עם פריטה', carry6 > 0 && borrow6 > 0 && carry6 + borrow6 === n6, carry6 + '+' + borrow6 + ' מתוך ' + n6);
  check('C7', 'רמה 7: חיבור מעל 100 ועשרות שלמות כמו 240+30', over100at7 && round7);
  check('C8', 'רמה 8: תלת-ספרתי עם חד/דו-ספרתי, וחיסור תלת-ספרתי', tens8 && big8);
  check('C9', 'סוגים ישנים נשארים בטווח רמה 5 גם ברמות 6-8', (() => {
    for (let i = 0; i < 1500; i++) {
      const t = pick(['compare', 'sequence', 'missing', 'visual', 'count']), q = Q.generate(6 + (i % 3), t, false);
      if (Math.max(...nums(plain(q.html) + ' ' + (q.text || '')), 0) > 100) return false;
    }
    return true;
  })());
}

// סוגי הליבה החדשים
{
  const nb = {}, nf = (k, i) => { (nb[k] = nb[k] || []).push(i); };
  const NEWT = ['vertical', 'tf', 'estimate', 'inverse', 'word2'];
  const rowsOf = (html) => [...html.matchAll(/<div class="vr"><i>([^<]*)<\/i>((?:<b[^>]*>[^<]*<\/b>)*)<\/div>/g)].map(r => ({ sign: r[1], cells: [...r[2].matchAll(/<b([^>]*)>([^<]*)<\/b>/g)].map(c => ({ blank: /blank/.test(c[1]), ch: c[2] })) }));
  for (let lv = 6; lv <= 8; lv++) for (const t of NEWT) {
    if (t === 'estimate' && lv < 7) continue;
    for (let i = 0; i < 700; i++) {
      const key = t + '@' + lv, q = Q.generate(lv, t, i % 4 === 0);
      if (q.type !== t) nf('type ' + key, q.type);
      if (q.input === 'choices') {
        const vs = q.choices.map(c => c.v), two = vs.includes('T') || vs.includes('A'), signs = vs.includes('>');
        if (vs.length !== (two ? 2 : signs ? 3 : 4) || new Set(vs).size !== vs.length || !vs.includes(q.answer)) nf('אפשרויות ' + key, vs.join() + '/' + q.answer);
      } else if (!(q.input === 'pad' && q.answer >= 0 && q.answer <= 999)) nf('קלט ' + key, q.input);
      for (const f of ['spoken', 'hintSpoken', 'explainSpoken']) { if (!q[f]) nf('ללא הקראה ' + f + ' ' + key, ''); else if (/\d/.test(q[f])) nf('ספרה בהקראה ' + f + ' ' + key, q[f]); }
      const txt = plain(q.html), ex = plain(q.explainHtml);
      if (t === 'vertical') {
        const rows = rowsOf(q.html), num = (r) => +r.cells.map(c => c.ch).join('') || 0;
        const a = num(rows[0]), b = num(rows[1]), minus = rows[1].sign === '−', res = minus ? a - b : a + b;
        if (rows.length !== 3) nf('שורות ' + key, rows.length);
        else if (q.input === 'pad' || q.input === 'choices' && rows[2].cells.every(c => c.blank || c.ch === '')) { if (res !== q.answer) nf('מאונך תוצאה ' + key, a + (minus ? '-' : '+') + b + '/' + q.answer); }
        else { const bi = rows[2].cells.findIndex(c => c.blank); const digs = String(res); const idx = bi - (rows[2].cells.length - digs.length); if (+digs[idx] !== q.answer) nf('ספרה חסרה ' + key, a + ',' + b + ',' + q.answer); }
        if (minus ? (a % 10 >= b % 10) : (a % 10 + b % 10 < 10)) nf('בלי פריטה/חציה ' + key, a + (minus ? '-' : '+') + b);
      }
      if (t === 'tf') {
        const m = txt.match(/^(.*) = (\d+)$/); if (!m || (ev(m[1]) === +m[2]) !== (q.answer === 'T')) nf('נכון/לא נכון ' + key, txt + '/' + q.answer);
      }
      if (t === 'estimate') {
        if (/^א /.test(txt)) {
          const m = txt.match(/^א (.*?) ב (.*)$/), x = ev(m[1]), y = ev(m[2]), big = /גדולה/.test(q.text);
          if ((x > y) === big ? q.answer !== 'A' : q.answer !== 'B') nf('איזה גדול ' + key, txt + '/' + q.answer);
        } else {
          const m = txt.match(/^(.*?) \? (.*)$/), x = ev(m[1]), y = ev(m[2]);
          if (q.answer !== (x > y ? '>' : x < y ? '<' : '=')) nf('סימן ' + key, txt + '/' + q.answer);
        }
      }
      if (t === 'inverse') {
        // כל משוואה ב-div משלה; האחרונה היא השאלה, והראשונה (אם יש שתיים) נתון נכון
        const eqs = [...q.html.matchAll(/<div class="equation">(.*?)<\/div>/g)].map(e => e[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
        const ask = eqs[eqs.length - 1].split(' = ')[0];
        if (eqs.length === 2) { const [l, r] = eqs[0].split(' = '); if (ev(l) !== +r) nf('נתון שגוי ' + key, txt); }
        if (ev(ask) !== q.answer) nf('הפוכות ' + key, txt + '/' + q.answer);
      }
      if (t === 'word2') {
        const lines = [...q.explainHtml.matchAll(/<div class="equation step">(.*?)<\/div>/g)].map(e => e[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
        const [l, r] = (lines[lines.length - 1] || '').split(' = ');
        if (!r || +r !== q.answer || ev(l) !== q.answer) nf('בעיה ' + key, ex.slice(0, 80) + '/' + q.answer);
        if (q.answer < 0 || q.answer > 250) nf('בעיה טווח ' + key, q.answer);
      }
    }
  }
  check('C10', 'כל סוגי הליבה החדשים נכונים (רמות 6-8)', Object.keys(nb).length === 0, JSON.stringify(Object.fromEntries(Object.entries(nb).slice(0, 4).map(([k, v]) => [k, [v.length, v[0]]]))));
  // מין דקדוקי ושמות בבעיות מורכבות
  let gb = 0, gc = 0;
  for (let i = 0; i < 3000; i++) { const q = Q.generate(8, 'word2', false); if (/עוגיות|מכוניות|דבורים|חלליות|פטריות|צפרדעים|מתנות/.test(q.spoken)) { gc++; if (/(שלושה|ארבעה|חמישה|שישה|שבעה|תשעה|שני) (עוגיות|מכוניות|דבורים|חלליות|פטריות|צפרדעים|מתנות)/.test(q.spoken)) gb++; } }
  check('C11', 'בעיות מורכבות: מין תקין לפני שם עצם נקבי', gc > 50 && gb === 0, gc + ' נבדקו, ' + gb + ' שגויים');
  check('C12', 'בעיות מורכבות: רמה 6 בלי איסוף ובלי שני צעדים; רמה 8 עם שניהם',
    Array.from({ length: 800 }, () => Q.generate(6, 'word2', false)).every(q => !/ק"ג|מחברת|ואז/.test(q.text)) &&
    Array.from({ length: 800 }, () => Q.generate(8, 'word2', false)).some(q => /ק"ג|מחברת/.test(q.text)) &&
    Array.from({ length: 800 }, () => Q.generate(8, 'word2', false)).some(q => /ואז/.test(q.text)));
  check('C13', 'ההקראה קוראת משבצת ריקה "כמה"', /כמה/.test(Array.from({ length: 300 }, () => Q.generate(8, 'word2', false).hintSpoken).find(h => /כמה/.test(h)) || ''));
}


// ---------- שלב 4: שעון, כסף, מדידות, שברים, נתונים ----------
{
  const S4 = ['time', 'money', 'measure', 'fractions', 'data', 'geometry'];
  check('T1', 'ששת הנתיבים רשומים, מסתובבים, ולכל סוג יש הסבר ותווית',
    S4.every(k => Q.STRANDS[k].rotating && Q.STRANDS[k].types && Q.STRANDS[k].types.every(t => Q.HOW_TO[t] && Q.TYPE_LABELS[t] && Q.strandOf(t) === k)));
  check('T2', 'ספי הפתיחה: שעון 2, כסף ומדידות 3, שברים, נתונים וגאומטריה 4', Q.STRANDS.time.open === 2 && Q.STRANDS.money.open === 3 && Q.STRANDS.measure.open === 3 && Q.STRANDS.fractions.open === 4 && Q.STRANDS.data.open === 4 && Q.STRANDS.geometry.open === 4);

  const tb = {}, tf = (k, i) => { (tb[k] = tb[k] || []).push(i); };
  const svgTime = (svg) => {
    const rot = [...svg.matchAll(/rotate\(([\d.]+) 50 50\)/g)].map(m => +m[1]);
    const mn = Math.round(rot[1] / 6) % 60, hr = Math.floor(rot[0] / 30 + 1e-9) || 12;
    return hr + ':' + (mn < 10 ? '0' : '') + mn;
  };
  const DUR = { 'רבע שעה': 15, 'חצי שעה': 30, 'שלושה רבעי שעה': 45, 'שעה': 60, 'שעה ורבע': 75, 'שעה וחצי': 90, 'שעתיים': 120, 'שעתיים וחצי': 150, 'שלוש שעות': 180, 'שלוש שעות וחצי': 210 };
  const toMin = (t) => { const [h2, m2] = t.split(':').map(Number); return (h2 % 12) * 60 + m2; };
  const chipVals = (html) => [...html.matchAll(/class="mny (?:coin|note) v(\d+)"/g)].map(m => +m[1]);
  const CE = { '🍎': 'תפוחים', '🍌': 'בננות', '🍇': 'ענבים', '🍓': 'תותים', '🍊': 'תפוזים' };

  for (const strand of S4) {
    const max = Q.STRANDS[strand].max;
    for (let st = 1; st <= max; st++) for (const t of Q.STRANDS[strand].types) for (let i = 0; i < 500; i++) {
      const key = t + '@' + st, q = Q.generate(st, t, i % 4 === 0);
      if (q.type !== t) tf('type ' + key, q.type);
      const vs = q.choices.map(c => c.v);
      if (![2, 3, 4].includes(vs.length) || new Set(vs).size !== vs.length || !vs.includes(q.answer)) tf('אפשרויות ' + key, vs.join() + '/' + q.answer);
      for (const f of ['spoken', 'hintSpoken', 'explainSpoken']) { if (!q[f]) tf('ללא הקראה ' + f + ' ' + key, ''); else if (/\d/.test(q[f])) tf('ספרה בהקראה ' + f + ' ' + key, q[f]); }
      const txt = plain(q.html), qt = q.text || '';
      if (t === 'clock') {
        const tm = svgTime(q.html), dt = q.html.match(/data-time="([^"]+)"/)[1];
        if (tm !== dt || tm !== q.answer) tf('שעון ' + key, tm + '/' + dt + '/' + q.answer);
        const mm = +q.answer.split(':')[1];
        if (st === 1 && mm !== 0) tf('שלב 1 לא שעה שלמה ' + key, q.answer);
        if (st === 2 && ![0, 30].includes(mm)) tf('שלב 2 לא חצאים ' + key, q.answer);
      }
      if (t === 'tclock') {
        const target = qt.match(/(\d+:\d\d)/)[1];
        const bad2 = q.choices.some(c => svgTime(c.sym) !== c.v);
        if (target !== q.answer || bad2) tf('בחירת שעון ' + key, target + '/' + q.answer);
      }
      if (t === 'duration') {
        let m;
        if ((m = qt.match(/בשעה (\d+:\d\d) ונמשך (.*)\. באיזו/))) {
          const end = (toMin(m[1]) + DUR[m[2]]) % 720, ans = toMin(q.answer);
          if (DUR[m[2]] == null || end !== ans) tf('סיום ' + key, qt + '/' + q.answer);
        } else if ((m = qt.match(/בשעה (\d+:\d\d) וסיימנו בשעה (\d+:\d\d)/))) {
          const d = ((toMin(m[2]) - toMin(m[1])) % 720 + 720) % 720;
          if (d / 60 !== +q.answer) tf('משך ' + key, qt + '/' + q.answer);
        } else tf('ניסוח ' + key, qt);
      }
      if (t === 'coins') {
        const v = chipVals(q.html), cap = [30, 130, 160, 260][st - 1];
        if (v.reduce((a, b) => a + b, 0) !== q.answer || q.answer > cap || v.length < 3) tf('ספירת כסף ' + key, v.join() + '/' + q.answer);
        if (st === 1 && v.some(x => x >= 20)) tf('שטר בשלב 1 ' + key, v.join());
      }
      if (t === 'pay') {
        const T = +qt.match(/שווה (\d+) שקלים/)[1];
        const sums = q.choices.map(c => chipVals(c.sym).reduce((a, b) => a + b, 0)), right = q.choices.findIndex(c => c.v === q.answer);
        if (sums[right] !== T || sums.filter(x => x === T).length !== 1) tf('דרכי תשלום ' + key, T + ':' + sums.join());
      }
      if (t === 'change') {
        const n = nums(qt), pay = n[n.length - 1], prices = n.slice(0, -1);
        if (pay - prices.reduce((a, b) => a + b, 0) !== q.answer || q.answer <= 0 || pay > 200) tf('עודף ' + key, qt + '/' + q.answer);
      }
      if (t === 'ruler') {
        const m = q.html.match(/data-from="(\d+)" data-to="(\d+)" data-n="(\d+)"/);
        if (+m[2] - +m[1] !== q.answer || +m[2] > +m[3] || q.answer < 1) tf('סרגל ' + key, m.slice(1).join() + '/' + q.answer);
        if (st === 1 && +m[1] !== 0) tf('שלב 1 לא מ-0 ' + key, m[1]);
      }
      if (t === 'unit' && typeof q.answer === 'number') {
        const n = nums(qt);
        const want = /כמה סנטימטרים/.test(qt) ? n[0] * 100 : n[0] / 100;
        if (want !== q.answer) tf('המרה ' + key, qt + '/' + q.answer);
      }
      if (t === 'area' || t === 'perimeter') {
        const g = q.html.match(/data-rows="(\d+)" data-cols="(\d+)"/), on = (q.html.match(/class="on"/g) || []).length;
        if (t === 'area' && on !== q.answer) tf('שטח ' + key, on + '/' + q.answer);
        if (t === 'perimeter' && 2 * (+g[1] + +g[2]) !== q.answer) tf('היקף ' + key, g.slice(1).join() + '/' + q.answer);
        if (st === 2 && /class="off"/.test(q.html)) tf('צורת L בשלב 2 ' + key, '');
      }
      if (t === 'frac') {
        const m = q.html.match(/data-n="(\d+)" data-k="(\d+)"/), n = +m[1], k = +m[2];
        const want = k === n ? 'whole' : k * 2 === n ? 'half' : k * 4 === n ? 'quarter' : 'three';
        const shaded = (q.html.match(/fill="#ffb347"/g) || []).length;
        if (want !== q.answer || shaded !== k) tf('שבר ' + key, n + '/' + k + '/' + q.answer);
        if (st === 1 && n !== 2) tf('שלב 1 רק חצאים ' + key, n);
      }
      if (t === 'fracof') {
        const m = qt.match(/(חצי|רבע|שלושה רבעים) מ-(\d+)/), n = +m[2], want = m[1] === 'חצי' ? n / 2 : m[1] === 'רבע' ? n / 4 : n / 4 * 3;
        if (want !== q.answer || want !== Math.floor(want)) tf('שבר של כמות ' + key, qt + '/' + q.answer);
        if (st === 1 && m[1] !== 'חצי') tf('שלב 1 רק חצי ' + key, qt);
      }

      if (t === 'solid' || t === 'parts3d') {
        const kind = q.html.match(/data-kind="([^"]+)"/)[1];
        if (t === 'solid' && kind !== q.answer) tf('גוף ' + key, kind + '/' + q.answer);
        if (t === 'solid' && st === 1 && !['cube', 'sphere', 'cylinder', 'cone'].includes(kind)) tf('גוף בשלב 1 ' + key, kind);
        if (t === 'parts3d') {
          const T3 = { cube: [6, 8, 12], cuboid: [6, 8, 12], pyramid: [5, 5, 8] }[kind], idx = /פאות/.test(qt) ? 0 : /קדקודים/.test(qt) ? 1 : 2;
          if (!T3 || T3[idx] !== q.answer) tf('חלקי גוף ' + key, kind + qt + '/' + q.answer);
        }
      }
      if (t === 'objsolid') {
        const MAP = { '🎲': 'cube', '📦': 'cuboid', '🥫': 'cylinder', '🍦': 'cone', '⚽': 'sphere' }, e = Object.keys(MAP).find(x => q.html.includes(x));
        if (!e || MAP[e] !== q.answer) tf('חפץ וגוף ' + key, q.html + '/' + q.answer);
      }
      if (t === 'shape') {
        const kind = q.html.match(/data-kind="([^"]+)"/)[1], SIDES = { triangle: 3, square: 4, rectangle: 4, circle: 0 };
        if (/כמה צלעות/.test(qt) ? SIDES[kind] !== q.answer : kind !== q.answer) tf('צורה ' + key, kind + '/' + q.answer);
      }
      if (['symmetry', 'reflect', 'translate'].includes(t)) {
        const gOf = (html) => { const m = html.match(/data-g="([^"]+)"/); return m ? m[1].split('/').map(r => r.split('').map(Number)) : null; };
        const grids = q.choices.map(c => gOf(c.sym)), ai = q.choices.findIndex(c => c.v === q.answer), gs = grids.map(g => g.map(r => r.join('')).join('/'));
        if (new Set(gs).size !== gs.length) tf('לוחות זהים ' + key, gs.join());
        const mir = (g) => g.map(r => r.slice().reverse());
        const sameG = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        if (t === 'symmetry') { if (!sameG(grids[ai], mir(grids[ai])) || grids.some((g, i) => i !== ai && sameG(g, mir(g)))) tf('סימטריה ' + key, gs.join()); }
        if (t === 'reflect') {
          const P = gOf(q.html);
          if (!sameG(grids[ai], mir(P)) || grids.some((g, i) => i !== ai && sameG(g, mir(P)))) tf('שיקוף ' + key, gs.join());
        }
        if (t === 'translate') {
          const P = gOf(q.html), m = qt.match(/(\d+) ימינה ו-(\d+) למטה/), dx = +m[1], dy = +m[2];
          const cells = (g) => g.flatMap((r, i) => r.map((v, j) => v ? [i, j] : null)).filter(Boolean);
          const a = cells(P), b = cells(grids[ai]);
          if (a.length !== b.length || !a.every(([i, j], k) => b[k][0] === i + dy && b[k][1] === j + dx)) tf('הזזה ' + key, qt + gs[ai]);
          if (grids.some((g, i) => i !== ai && cells(g).length !== a.length)) tf('הזזה מסיח בגודל אחר ' + key, gs.join());
        }
      }
      if (t === 'pict' || t === 'bar') {
        let vals, emo;
        if (t === 'pict') {
          const unit = +q.html.match(/data-unit="(\d+)"/)[1];
          const rows = [...q.html.matchAll(/<b class="pict-lbl">([^<]+)<\/b><div class="pict-syms">((?:<span>[^<]*<\/span>)*)<\/div>/g)];
          emo = rows.map(r => r[1]); vals = rows.map(r => (r[2].match(/<span>/g) || []).length * unit);
          if (vals.join() !== q.html.match(/data-v="([^"]+)"/)[1]) tf('תרשים תמונות ' + key, vals.join());
          if (st === 1 && unit !== 1) tf('שלב 1 סמל=1 ' + key, unit);
        } else {
          vals = q.html.match(/data-v="([^"]+)"/)[1].split(',').map(Number);
          emo = [...q.html.matchAll(/<text [^>]*font-size="15">([^<]+)<\/text>/g)].map(r => r[1]);
        }
        if (emo.length !== vals.length || new Set(vals).size !== vals.length) tf('נתונים ' + key, vals.join());
        const byName = (n) => emo.findIndex(e => CE[e] === n);
        let m;
        if ((m = qt.match(/אוהבים (\S+)\?/)) && /^כמה ילדים אוהבים/.test(qt)) { if (vals[byName(m[1])] !== q.answer) tf('קריאה ' + key, qt + '/' + q.answer + '/' + vals.join()); }
        else if (/הכי הרבה/.test(qt)) { if (emo[vals.indexOf(Math.max(...vals))] !== q.answer) tf('הכי הרבה ' + key, vals.join() + '/' + q.answer); }
        else if (/הכי מעט/.test(qt)) { if (emo[vals.indexOf(Math.min(...vals))] !== q.answer) tf('הכי מעט ' + key, vals.join() + '/' + q.answer); }
        else if ((m = qt.match(/יותר אוהבים (\S+) מאשר (\S+)\?/))) { if (vals[byName(m[1])] - vals[byName(m[2])] !== q.answer || q.answer <= 0) tf('הפרש ' + key, qt + '/' + q.answer); }
        else if (/בסך הכול/.test(qt)) { if (vals.reduce((a, b) => a + b, 0) !== q.answer) tf('סך הכול ' + key, vals.join() + '/' + q.answer); }
        else tf('ניסוח שאלה ' + key, qt);
        if (vals.some(v => v < 1 || v > 10)) tf('טווח ערכים ' + key, vals.join());
      }
    }
  }
  check('T3', 'כל תרגילי שלב 4 תקינים (שעון, כסף, מדידות, שברים, נתונים; כל השלבים)', Object.keys(tb).length === 0,
    JSON.stringify(Object.fromEntries(Object.entries(tb).slice(0, 5).map(([k, v]) => [k, [v.length, v[0]]]))));

  // שעה במילים
  const hr = (n) => Q.numWord(n, 'f');
  check('T4', 'ההקראה של שעון בשעות שלמות, חצאים ורבעים',
    Q.generate(1, 'clock', false).spoken.length > 0 && /שתים עשרה/.test(Array.from({ length: 400 }, () => Q.generate(2, 'clock', false).explainSpoken).find(t => /שתים עשרה/.test(t)) || '') &&
    Array.from({ length: 600 }, () => Q.generate(3, 'tclock', false).spoken).some(t => /רבע ל/.test(t)));

  // סיבוב בין הנתיבים במשימה
  const rotOpen = ['mult', 'place', 'time', 'money', 'measure', 'fractions', 'data', 'geometry'];
  let rotOk = true, rotInfo = '', seenRot = new Set();
  for (let i = 0; i < 400; i++) {
    const pl = Q.missionPlan(5, 8, { open: rotOpen, stages: {} }), ks = pl.map(Q.strandOf);
    const cnt = (k) => ks.filter(x => x === k).length, rot = ks.filter(k => Q.STRANDS[k].rotating);
    ks.forEach(k => { if (Q.STRANDS[k].rotating) seenRot.add(k); });
    if (pl.length !== 8 || cnt('core') < 3 || cnt('mult') !== 3 || cnt('place') !== 1 || rot.length > 2 || new Set(rot).size !== rot.length) { rotOk = false; rotInfo = ks.join(); }
  }
  check('T5', 'משימה עם כל הנתיבים: לפחות 3 ליבה, 3 כפל, 1 ערך מקום, ועד שני נתיבים מסתובבים שונים', rotOk, rotInfo);
  check('T6', 'כל הנתיבים המסתובבים מקבלים תור לאורך זמן', S4.every(k => seenRot.has(k)), [...seenRot].join());
  const lvl3 = Array.from({ length: 300 }, () => Q.missionPlan(3, 8, { open: ['mult', 'time', 'money', 'measure'], stages: {} }).map(Q.strandOf));
  check('T7', 'ברמה 3: כפל 3, לפחות 3 ליבה, ועד שני מסתובבים', lvl3.every(ks => ks.length === 8 && ks.filter(k => k === 'mult').length === 3 && ks.filter(k => k === 'core').length >= 3 && ks.filter(k => Q.STRANDS[k].rotating).length <= 2));
  const short = Q.missionPlan(5, 4, { open: rotOpen, stages: {} }).map(Q.strandOf);
  check('T8', 'אתגר הכוכב (4 תרגילים): נשאר תרגיל ליבה', short.length === 4 && short.includes('core'), short.join());
}


// ---------- מה חסר: כל הצורות של נעלמים ----------
{
  const eb = {}, ef = (k, i) => { (eb[k] = eb[k] || []).push(i); };
  const evq = (t) => Function('return ' + t.replace(/−/g, '-'))();
  const shapesAt = {};
  for (let lv = 2; lv <= 8; lv++) for (let i = 0; i < 700; i++) {
    const q = Q.generate(lv, 'missing', i % 5 === 0);
    const eqt = ((q.html.match(/<div class="equation">(.*?)<\/div>/) || [, ''])[1]).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const shape = eqt.replace(/\d+/g, 'N'); (shapesAt[lv] = shapesAt[lv] || new Set()).add(shape);
    const cap = [0, 0, 20, 20, 50, 100, 100, 100, 100][lv] || 100;
    if (q.type !== 'missing') ef('type', q.type);
    if (/\d/.test(q.spoken + q.hintSpoken + q.explainSpoken)) ef('ספרה בהקראה ' + lv, q.spoken);
    if (!/כמה/.test(q.spoken)) ef('המשבצת לא נקראת "כמה" ' + lv, q.spoken);
    if (shape === '? + ? = N' && q.input === 'choices') {
      // שני מספרים עוקבים: בדיוק זוג אחד עוקב עם הסכום הנתון
      const total = +eqt.match(/= (\d+)$/)[1], pairs = q.choices.map(c => c.v.split(',').map(Number));
      const good = pairs.filter(([x, y]) => y === x + 1 && x + y === total);
      if (total % 2 === 0 || good.length !== 1 || q.answer !== good[0].join(',') || pairs.length !== 4 || new Set(q.choices.map(c => c.v)).size !== 4) ef('עוקבים ' + lv, eqt + '/' + q.answer);
      if (lv < 4) ef('עוקבים לפני רמה 4', lv);
    } else {
      const ans = q.answer, filled = eqt.replace(/\?/g, String(ans)), [l, r] = filled.split(' = ');
      if (evq(l) !== evq(r) || !(ans >= 0)) ef('משוואה ' + lv, eqt + '/' + ans);
      if (+Math.max(...nums(eqt)) > cap && lv <= 5) ef('טווח ' + lv, eqt);
      if (shape === '? + ? = N' && ans * 2 !== evq(r)) ef('שתי תיבות ' + lv, eqt + '/' + ans);
      if (q.input === 'choices' && (q.choices.length !== 4 || !q.choices.some(c => c.v === ans))) ef('אפשרויות ' + lv, eqt);
      if (lv >= 3 && q.input !== 'pad') ef('מרמה 3 מקלדת ' + lv, eqt);
    }
  }
  check('E1', 'מה חסר: כל הצורות נכונות (רמות 2-8)', Object.keys(eb).length === 0, JSON.stringify(Object.fromEntries(Object.entries(eb).slice(0, 4).map(([k, v]) => [k, [v.length, v[0]]]))));
  const has = (lv, sh) => shapesAt[lv] && shapesAt[lv].has(sh);
  check('E2', 'רמה 2: ארבע צורות בסיס, כולל נעלם במחוסר (□ − 5 = 8)', ['N + ? = N', '? + N = N', 'N − ? = N', '? − N = N'].every(sh => has(2, sh)) && shapesAt[2].size === 4, [...(shapesAt[2] || [])].join(' | '));
  check('E3', 'רמה 3: גם משוואה הפוכה (12 = 7 + □) ושתי תיבות (□ + □ = 16)', ['N = N + ?', 'N = ? + N', 'N = N − ?', 'N = ? − N', '? + ? = N'].every(sh => has(3, sh)));
  check('E4', 'הצורות ההפוכות ושתי התיבות לא מופיעות ברמה 2', !['N = N + ?', '? + ? = N'].some(sh => has(2, sh)));
  check('E5', 'רמה 4: זוג מספרים עוקבים (□ + □ = 17) בבחירה', Array.from({ length: 1500 }, () => Q.generate(4, 'missing', false)).some(q => q.input === 'choices' && /\d+,\d+/.test(String(q.answer))));
}

// ---------- הגירה של שמירות ישנות ----------
// טוענים מחדש את storage.js מול localStorage מדומה שמכיל שמירה מלפני הנתיבים
{
  const realWindow = global.window;
  const KEY = 'mg-number-journey-v1', store = {};
  const load = (save) => {
    store[KEY] = JSON.stringify(save);
    global.window = { localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } } };
    delete require.cache[require.resolve(R + 'storage.js')];
    require(R + 'storage.js');
    return global.window.MG.Storage.load();
  };
  const old = load({ version: 1, progress: { level: 4, stars: 20, coins: 7 }, owned: ['hat-top'] });
  check('G1', 'שמירה ישנה נטענת עם שלב 1 בכפל, בלי לאבד נתונים',
    old.progress.skills && old.progress.skills.mult === 1 && old.progress.level === 4 && old.progress.stars === 20 && old.owned[0] === 'hat-top',
    JSON.stringify(old.progress));
  check('G2', 'שמירה ישנה — אין פתיחה מוקדמת של נתיבים', JSON.stringify(old.progress.opened) === '{}');
  const kept = load({ version: 1, progress: { level: 5, skills: { mult: 4 }, opened: { mult: true } } });
  check('G3', 'שלב כפל שנשמר נשמר', kept.progress.skills.mult === 4 && kept.progress.opened.mult === true);
  const fresh = load(null);
  check('G4', 'התחלה חדשה: רמה 1 ושלב 1', fresh.progress.level === 1 && fresh.progress.skills.mult === 1 && JSON.stringify(fresh.progress.opened) === '{}');
  global.window = realWindow;
}

// ---------- גיבוי והעברת התקדמות (קוד העתק-הדבק) ----------
{
  const S = MG.Storage;
  const st = S.get();
  st.player = { name: 'נועה', face: 'capybara', color: '#6c5ce7', hat: '👑' };
  Object.assign(st.progress, { level: 3, stars: 17, coins: 33, coinsEarned: 90, totalAnswered: 120, totalCorrect: 100, firstTryCorrect: 80, missions: 9 });
  st.progress.skills.mult = 4; st.progress.opened = { mult: true };
  st.progress.worlds = { meadow: { stars: 12, missions: 5, done: true } };
  st.owned = ['hat-crown']; st.stickers = ['🦄', '🐙']; st.medals = ['m1'];
  st.byType = { add: { ok: 7, total: 9 } };
  st.settings = { sound: false, speech: true, autoRead: true };
  st.parent.dailyLimitMin = 45; st.usage.usedSec = 123;
  const code = S.exportCode();

  check('B1', 'הקוד בפורמט MGJ1.<סכום>.<נתונים>', /^MGJ1\.[0-9a-f]{8}\.[A-Za-z0-9_-]+$/.test(code), code.slice(0, 40));
  const r = S.readCode(code);
  check('B2', 'קוד תקין נקרא', r.ok === true, JSON.stringify(r).slice(0, 100));
  if (r.ok) {
    const n = r.state;
    check('B3', 'הקוד שומר שחקן, כוכבים, מטבעות, רמה ושלבי נתיבים',
      n.player.name === 'נועה' && n.player.face === 'capybara' && n.player.color === '#6c5ce7' && n.player.hat === '👑' &&
      n.progress.stars === 17 && n.progress.coins === 33 && n.progress.level === 3 && n.progress.skills.mult === 4 && n.progress.opened.mult === true,
      JSON.stringify(n.progress).slice(0, 150));
    check('B4', 'הקוד שומר עולמות, פריטים, מדבקות, מדליות וסטטיסטיקה',
      n.progress.worlds.meadow.stars === 12 && n.progress.worlds.meadow.done === true &&
      n.owned[0] === 'hat-crown' && n.stickers.length === 2 && n.medals[0] === 'm1' && n.byType.add.ok === 7 && n.byType.add.total === 9);
    check('B5', 'הקוד שומר הגדרות קול והקראה', n.settings.sound === false && n.settings.speech === true && n.settings.autoRead === true);
  }
  check('B6', 'הקוד אינו מכיל הגדרות הורים וזמן יומי', (() => {
    const d = JSON.parse(Buffer.from(code.split('.')[2].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')).d;
    return d.parent === undefined && d.usage === undefined;
  })());

  // עמידות לשיבושי העתקה
  const wrapped = code.replace(/(.{37})/g, '$1\n  ') + '\n';
  check('B7', 'רווחים ושורות חדשות בקוד (עטיפת שורות בהדבקה) אינם פוגעים', S.readCode(wrapped).ok === true);
  check('B8', 'סימני כיווניות נסתרים (LRM/RLM) אינם פוגעים', S.readCode('‏' + code.replace('.', '‎.')).ok === true);
  check('B9', 'קוד חתוך נדחה כ-checksum', S.readCode(code.slice(0, code.length - 6)).error === 'checksum');
  check('B10', 'תו ששונה בקוד נדחה כ-checksum', (() => {
    const i = code.length - 5; const c = code[i] === 'A' ? 'B' : 'A';
    return S.readCode(code.slice(0, i) + c + code.slice(i + 1)).error === 'checksum';
  })());
  check('B11', 'טקסט שאינו קוד נדחה כ-format', S.readCode('שלום עולם').error === 'format' && S.readCode('').error === 'format' && S.readCode(null).error === 'format');
  check('B12', 'גרסת קוד אחרת נדחית כ-version', S.readCode(code.replace('MGJ1.', 'MGJ2.')).error === 'version');

  // קוד עם סכום ביקורת תקין אבל תוכן פגום או עוין
  function forge(obj) {
    const json = typeof obj === 'string' ? obj : JSON.stringify(obj);
    const b64 = Buffer.from(json, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    let h = 0x811c9dc5; for (let i = 0; i < b64.length; i++) { h ^= b64.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return 'MGJ1.' + ('00000000' + h.toString(16)).slice(-8) + '.' + b64;
  }
  check('B13', 'JSON שבור נדחה כ-data', S.readCode(forge('{not json')).error === 'data');
  check('B14', 'בלי שחקן או התקדמות נדחה כ-data', S.readCode(forge({ v: 1, d: { player: {} } })).error === 'data' && S.readCode(forge({ v: 1, d: 5 })).error === 'data' && S.readCode(forge({ v: 2, d: {} })).error === 'data');
  const evil = S.readCode(forge({ v: 1, d: {
    player: { name: '<img src=x onerror=alert(1)>'.repeat(5), face: 'x'.repeat(100), color: 'red;background:url(//evil)', hat: {} },
    progress: { stars: -5, coins: 'הרבה', level: 99, totalAnswered: Infinity, skills: { mult: -3, place: 400 }, worlds: { 'a b<': { stars: 1 }, ok: { stars: 'x', missions: 3, done: 'yes' } }, opened: { mult: 'yes', time: true } },
    owned: ['a', 5, null, { x: 1 }, 'b'], stickers: 'לא רשימה', medals: Array(2000).fill('m'),
    byType: { add: { ok: 'x', total: 4 }, 'bad key!': { ok: 1, total: 1 } },
    settings: { sound: 'yes', speech: 0 }, help: { tourDone: 'true', seenTypes: [1, 'a'] }
  } }));
  check('B15', 'קוד עוין עדיין נקרא (אחרי ניקוי)', evil.ok === true);
  if (evil.ok) {
    const n = evil.state;
    check('B16', 'שם ארוך נדחה לברירת מחדל, צבע לא תקין חוזר לברירת מחדל, פנים וכובע חריגים מנוקים',
      n.player.name === '' && n.player.face === '🦊' && n.player.color === '#ffd166' && n.player.hat === '', JSON.stringify(n.player));
    check('B17', 'מספרים שליליים, טקסט ואינסוף מוחלפים בברירת מחדל; רמה ושלב מוגבלים ל-1..8',
      n.progress.stars === 0 && n.progress.coins === 0 && n.progress.totalAnswered === 0 && n.progress.level === 8 && n.progress.skills.mult === 1 && n.progress.skills.place === 8, JSON.stringify(n.progress.skills));
    check('B18', 'עולמות ופתיחות: מפתח לא חוקי נזרק, ערכים לא תקינים מנוקים',
      Object.keys(n.progress.worlds).join() === 'ok' && n.progress.worlds.ok.stars === 0 && n.progress.worlds.ok.missions === 3 && n.progress.worlds.ok.done === false &&
      JSON.stringify(n.progress.opened) === '{"time":true}', JSON.stringify(n.progress.worlds) + JSON.stringify(n.progress.opened));
    check('B19', 'רשימות: רק מחרוזות, ועד 500 פריטים; לא-רשימה הופכת לריקה',
      n.owned.join() === 'a,b' && n.stickers.length === 0 && n.medals.length === 500);
    check('B20', 'סטטיסטיקה: מפתח לא חוקי נזרק, ערך לא תקין מאופס',
      Object.keys(n.byType).join() === 'add' && n.byType.add.ok === 0 && n.byType.add.total === 4);
    check('B21', 'הגדרות ועזרה: ערך שאינו בוליאני חוזר לברירת מחדל',
      n.settings.sound === true && n.settings.speech === true && n.help.tourDone === false && n.help.seenTypes.join() === 'a');
  }

  // שחזור: ההתקדמות מוחלפת, והזמן היומי והגדרות ההורים נשארים של המכשיר הנוכחי
  S.reset();
  const cur = S.get(); cur.parent.dailyLimitMin = 60; cur.usage.usedSec = 777;
  S.restore(r.state);
  const after = S.get();
  check('B22', 'שחזור מחליף את ההתקדמות', after.progress.stars === 17 && after.player.name === 'נועה' && after.owned[0] === 'hat-crown');
  check('B23', 'שחזור משאיר את הגבלת הזמן והזמן היומי של המכשיר הנוכחי', after.parent.dailyLimitMin === 60 && after.usage.usedSec === 777);
  check('B24', 'קוד ממצב ששוחזר זהה לקוד המקורי (הלוך-חזור יציב)', S.exportCode() === code);
  S.reset();
}

// ---------- מצב בדיקות: פרופיל נפרד שאינו נוגע בנתוני הילדה ----------
{
  const realWindow = global.window;
  const KEY = 'mg-number-journey-v1', TKEY = KEY + '-test';
  const setup = (opts) => {
    const store = Object.assign({}, opts.store), sess = Object.assign({}, opts.sess);
    global.window = {
      localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
      sessionStorage: { getItem: k => (k in sess ? sess[k] : null), setItem: (k, v) => { sess[k] = v; }, removeItem: k => { delete sess[k]; } },
      location: { search: opts.search || '' }
    };
    delete require.cache[require.resolve(R + 'storage.js')];
    require(R + 'storage.js');
    return { S: global.window.MG.Storage, store, sess };
  };
  const girl = JSON.stringify({ version: 1, player: { name: 'דנה' }, progress: { level: 4, stars: 33, coins: 12 }, owned: ['hat-top'] });

  // M1: בלי דגל – כותבים למפתח של הילדה בלבד
  let e = setup({ store: { [KEY]: girl } });
  e.S.load(); e.S.addStars(1);
  check('M1', 'בלי מצב בדיקות כותבים למפתח הראשי ולא למפתח הבדיקות', !e.S.isTestMode() && JSON.parse(e.store[KEY]).progress.stars === 34 && !(TKEY in e.store));

  // M2: עם דגל – פרופיל בדיקות נקי, ומפתח הילדה לא משתנה בייט-בייט
  e = setup({ store: { [KEY]: girl }, sess: { 'mg-test-mode': '1' } });
  const st = e.S.load();
  e.S.addStars(50); e.S.addCoins(100); e.S.save();
  check('M2', 'מצב בדיקות: פרופיל נקי (שם בדיקות, 300 דקות), נכתב רק למפתח הבדיקות, והמפתח הראשי זהה בייט-בייט',
    e.S.isTestMode() && st.player.name === 'בדיקות' && st.parent.dailyLimitMin === 300 && e.store[KEY] === girl
      && JSON.parse(e.store[TKEY]).progress.stars === 50, e.store[KEY]);

  // M3: ?test=1 מפעיל את המצב וקובע את הדגל לסשן
  e = setup({ store: { [KEY]: girl }, search: '?test=1' });
  check('M3', '?test=1 בכתובת מפעיל מצב בדיקות ושומר דגל בסשן', e.S.isTestMode() && e.sess['mg-test-mode'] === '1');

  // M4: העתקה חד-כיוונית
  e = setup({ store: { [KEY]: girl }, sess: { 'mg-test-mode': '1' } });
  e.S.load();
  const copied = e.S.copyMainToTest();
  const t = JSON.parse(e.store[TKEY]);
  check('M4', 'העתקת התקדמות הילדה לפרופיל הבדיקות: ההתקדמות הועתקה, המפתח הראשי לא השתנה, והזמן בבדיקות לא הועתק',
    copied && t.progress.level === 4 && t.progress.stars === 33 && t.owned[0] === 'hat-top' && t.parent.dailyLimitMin === 300 && e.store[KEY] === girl);
  e = setup({ store: { [KEY]: girl } });
  e.S.load();
  check('M4b', 'העתקה בלי מצב בדיקות נדחית ואינה נוגעת בכלום', e.S.copyMainToTest() === false && e.store[KEY] === girl && !(TKEY in e.store));

  // M5: איפוס בפרופיל הבדיקות לא נוגע בילדה
  e = setup({ store: { [KEY]: girl }, sess: { 'mg-test-mode': '1' } });
  e.S.load(); e.S.addStars(7); e.S.reset();
  check('M5', 'איפוס במצב בדיקות מאפס רק את פרופיל הבדיקות', JSON.parse(e.store[TKEY]).progress.stars === 0 && e.store[KEY] === girl);

  // M6: מעבר בין הפרופילים דרך הדגל
  e = setup({ store: { [KEY]: girl } });
  e.S.load(); e.S.setTestMode(true);
  const on = e.sess['mg-test-mode'] === '1';
  e.S.setTestMode(false);
  check('M6', 'setTestMode מדליק ומכבה את הדגל, והשמירה לפני המעבר נכתבת לפרופיל הנוכחי', on && !('mg-test-mode' in e.sess) && JSON.parse(e.store[KEY]).progress.stars === 33);

  global.window = realWindow;
}

console.log(JSON.stringify({ total: 60 + 7, failed: fails.length, fails }, null, 1));
