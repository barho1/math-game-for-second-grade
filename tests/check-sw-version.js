/* שומר שכל שינוי בקבצי המשחק מלווה בהעלאת VERSION ב-sw.js.
   ה-Service Worker מגיש מהמטמון קודם, ומזהה גרסה חדשה רק לפי VERSION: שינוי בלי העלאה
   משאיר מכשירים קיימים עם הקוד הישן (כך קרה עם תיקון מונה הכוכבים).
   שימוש: BASE_SHA=<קומיט הבסיס> node tests/check-sw-version.js
   בלי BASE_SHA הבדיקה מדלגת על השוואת הגרסאות, ובודקת רק שכל קובץ js/css רשום ב-ASSETS. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' });
const parse = src => {
  const v = /const VERSION = '([^']*)'/.exec(src);
  const block = /const ASSETS = \[([\s\S]*?)\]/.exec(src);
  const assets = block ? [...block[1].matchAll(/'([^']+)'/g)].map(m => m[1].replace(/^\.\//, '') || 'index.html') : [];
  return { version: v && v[1], assets };
};
const fail = [];

const head = parse(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'));
if (!head.version) fail.push('לא נמצא VERSION ב-sw.js');

// 1. כל קובץ js/css חייב להיות רשום ב-ASSETS, אחרת הוא לא יעבוד אופליין
for (const dir of ['js', 'css']) {
  for (const f of fs.readdirSync(path.join(root, dir))) {
    if (!head.assets.includes(dir + '/' + f)) fail.push(dir + '/' + f + ' לא רשום ב-ASSETS של sw.js');
  }
}

// 2. שינוי בקובץ שנשמר במטמון מחייב VERSION חדש
const base = process.env.BASE_SHA;
if (base) {
  let baseSw = '';
  try { baseSw = git('show', base + ':sw.js'); } catch (e) { /* אין sw.js בבסיס: אין מה להשוות */ }
  if (baseSw) {
    const b = parse(baseSw);
    const changed = git('diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean);
    const cached = changed.filter(f => f === 'sw.js' ? false : head.assets.includes(f) || b.assets.includes(f));
    if (cached.length && b.version === head.version) {
      fail.push('השתנו קבצים שנשמרים במטמון (' + cached.join(', ') + ') אבל VERSION נשאר ' + head.version +
        '. יש להעלות אותו ב-sw.js.');
    }
  }
}

if (fail.length) { fail.forEach(m => console.error('✗ ' + m)); process.exit(1); }
console.log('✓ גרסת ה-Service Worker תקינה (' + head.version + ')');
