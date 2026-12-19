// 날짜와 시간 계산. 화면이나 실리태번에 기대지 않는 순수 함수만 둔다.
// 시각은 모두 '1970-01-01부터의 분'(UTC 기준 숫자)이고 날짜는 YYYY-MM-DD 문자열이다.

export const DAY = 1440;
export const dateOf = n => new Date(n * 60000).toISOString().slice(0, 10);
export const toMin = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 60000);
export const clockOf = n => new Date(n * 60000).toISOString().slice(11, 16);
export const weekday = n => new Date(n * 60000).getUTCDay();
export const isDate = d => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(toMin(d)) && dateOf(toMin(d)) === d;

const startOf = n => Math.floor(n / DAY) * DAY;
const pad = n => String(n).padStart(2, '0');
const WEEK = '일월화수목금토';
const WEEK_EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_WORDS = { 하루: 1, 이틀: 2, 사흘: 3, 나흘: 4, 닷새: 5, 엿새: 6, 이레: 7, 일주일: 7, 여드레: 8, 아흐레: 9, 열흘: 10, 보름: 15 };
const COUNT = { 한: 1, 두: 2, 세: 3, 석: 3, 네: 4, 넉: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const NUM = '(\\d+|' + Object.keys(COUNT).sort((a, b) => b.length - a.length).join('|') + ')';
const count = x => COUNT[x] ?? Number(x);

// 달을 더한다. 1월 31일의 한 달 뒤는 2월 말일이다.
function addMonths(n, months) {
    const [y, m, d] = dateOf(n).split('-').map(Number), t = y * 12 + m - 1 + months;
    const year = Math.floor(t / 12), month = t % 12 + 1, first = String(year).padStart(4, '0') + '-' + pad(month);
    for (let day = d; day > 27; day--) if (isDate(first + '-' + pad(day))) return toMin(first + '-' + pad(day));
    return toMin(first + '-' + pad(Math.min(d, 27)));
}
const monthEnd = n => addMonths(toMin(dateOf(n).slice(0, 8) + '01'), 1) - DAY;

// ── 명절과 공휴일 ──
const FIXED = { '01-01': '새해', '03-01': '삼일절', '05-05': '어린이날', '06-06': '현충일', '08-15': '광복절', '10-03': '개천절', '10-09': '한글날', '12-25': '성탄절' };
const LUNAR = { '1-1': '설날', '4-8': '부처님 오신 날', '8-15': '추석' };
let lunarFormat;
const holidayCache = new Map();
export function holiday(date) {
    if (FIXED[date.slice(5)]) return FIXED[date.slice(5)];
    if (holidayCache.has(date)) return holidayCache.get(date);
    let name = '';
    const year = Number(date.slice(0, 4));
    // 음력 표는 근현대만 믿을 만하다. 가상 연도에는 양력 날짜만 적용한다.
    if (year >= 1900 && year <= 2100) try {
        lunarFormat ??= new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
        const part = Object.fromEntries(lunarFormat.formatToParts(new Date(date + 'T00:00Z')).map(x => [x.type, x.value]));
        name = LUNAR[part.month + '-' + part.day] || '';
    } catch { /* 음력을 모르는 브라우저에서는 양력만 */ }
    if (holidayCache.size > 800) holidayCache.clear();
    holidayCache.set(date, name);
    return name;
}
function nextHoliday(now, name) {
    for (let i = 0; i < 400; i++) if (holiday(dateOf(now + i * DAY)) === name) return startOf(now) + i * DAY;
    return null;
}

// ── 말로 적은 날짜 읽기 ──
export const partOf = t => /오전|아침|새벽|morning|dawn|\bam\b/i.test(t) ? '오전' : /오후|저녁|점심|한낮|밤|afternoon|evening|night|noon|\bpm\b/i.test(t) ? '오후' : '';

// '사흘 뒤', '다음 주 금요일', '크리스마스' → { date, approx, rel }. 날짜로 볼 수 없으면 null.
export function parseWhen(text, now) {
    const t = String(text ?? '').trim().toLowerCase(), today = startOf(now);
    if (!t) return null;
    const hit = (n, approx = false, rel = true) => Number.isFinite(n) && n >= toMin('0001-01-01') && n <= toMin('9999-12-31') ? { date: dateOf(n), approx, rel } : null;
    let m = t.match(/\d{4}-\d\d-\d\d/);
    if (m) return isDate(m[0]) ? hit(toMin(m[0]), false, false) : null;
    m = t.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/) || t.match(/^(\d{1,2})[-/.](\d{1,2})$/);
    if (m) {
        const make = y => String(y).padStart(4, '0') + '-' + pad(m[1]) + '-' + pad(m[2]), year = Number(dateOf(now).slice(0, 4));
        const d = [make(year), make(year + 1)].find(x => isDate(x) && toMin(x) >= today);
        return d ? hit(toMin(d), false, false) : null;
    }
    if (/그글피/.test(t)) return hit(today + 4 * DAY);
    if (/글피/.test(t)) return hit(today + 3 * DAY);
    if (/내일\s*모레|모레|day after tomorrow/.test(t)) return hit(today + 2 * DAY);
    if (/내일|다음\s*날|이튿날|tomorrow|next day/.test(t)) return hit(today + DAY);
    const later = '\\s*(?:쯤|정도)?\\s*(?:뒤|후|있다가|지나|later)';
    m = t.match(new RegExp('(' + Object.keys(DAY_WORDS).join('|') + ')' + later));
    if (m) return hit(today + DAY_WORDS[m[1]] * DAY);
    m = t.match(new RegExp(NUM + '\\s*(일|주일?|달|개월|년|해|days?|weeks?|months?|years?)' + later)) || t.match(new RegExp('in\\s+' + NUM + '\\s+(days?|weeks?|months?|years?)'));
    if (m) {
        const n = count(m[1]), u = m[2];
        if (/^(일|day)/.test(u)) return hit(today + n * DAY);
        if (/^(주|week)/.test(u)) return hit(today + n * 7 * DAY);
        return hit(addMonths(today, /^(달|개월|month)/.test(u) ? n : n * 12), true);
    }
    const ko = t.match(/([일월화수목금토])요일/), en = t.match(/\b(sun|mon|tue|wed|thu|fri|sat)(?:day|s|sday|nesday|rsday|urday|r|rs)?\b/);
    const wd = ko ? WEEK.indexOf(ko[1]) : en ? WEEK_EN.indexOf(en[1]) : -1;
    // 'next month', 'next year'의 next는 주가 아니다
    const weeks = /다다음\s*주|week after next/.test(t) ? 2 : /다음\s*주|담\s*주|next\s+(?:week|sun|mon|tue|wed|thu|fri|sat)/.test(t) ? 1 : 0;
    const monday = today - (weekday(today) + 6) % 7 * DAY;
    if (wd >= 0) {
        if (weeks) return hit(monday + (weeks * 7 + (wd + 6) % 7) * DAY);
        if (wd === weekday(today) && /이번\s*주|오늘|this/.test(t)) return hit(today);
        return hit(today + ((wd - weekday(today) + 6) % 7 + 1) * DAY);
    }
    if (/주말|weekend/.test(t)) {
        const sat = monday + (weeks * 7 + 5) * DAY;
        return hit(sat >= today ? sat : sat + DAY, true);
    }
    if (weeks) return hit(monday + weeks * 7 * DAY, true);
    m = t.match(/다음\s*달\s*(\d{1,2})\s*일/);
    if (m) return hit(addMonths(toMin(dateOf(now).slice(0, 8) + '01'), 1) + (Math.min(28, m[1]) - 1) * DAY);
    if (/다음\s*달|next month/.test(t)) return hit(addMonths(today, 1), true);
    if (/월말|이달\s*말|이번\s*달\s*말|end of (?:the|this) month/.test(t)) return hit(monthEnd(now), true);
    if (/연말|올해\s*말|end of (?:the|this) year/.test(t)) return hit(toMin(dateOf(now).slice(0, 4) + '-12-31'), true);
    if (/내년|next year/.test(t)) return hit(addMonths(today, 12), true);
    // '25일에'처럼 날만 말하면 이번 달, 이미 지났으면 다음 달의 그 날
    m = t.match(/(?:^|[^\d])(\d{1,2})\s*일(?!\s*(?:쯤|정도)?\s*(?:뒤|후|있다가|지나|동안|간|째))/);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= 31) {
        const first = toMin(dateOf(now).slice(0, 8) + '01');
        for (const base of [first, addMonths(first, 1)]) {
            const d = dateOf(base).slice(0, 8) + pad(m[1]);
            if (isDate(d) && toMin(d) >= today) return hit(toMin(d), false, false);
        }
    }
    if (/크리스마스|성탄|christmas/.test(t)) return hit(nextHoliday(now, '성탄절') ?? NaN);
    for (const name of ['설날', '추석', '새해', '어린이날', '한글날', '광복절']) if (t.includes(name)) return hit(nextHoliday(now, name) ?? NaN);
    m = t.match(/봄|여름|가을|겨울/);
    if (m) {
        const md = { 봄: '03-01', 여름: '06-01', 가을: '09-01', 겨울: '12-01' }[m[0]], y = Number(dateOf(now).slice(0, 4));
        const d = [y, y + 1].map(v => toMin(String(v).padStart(4, '0') + '-' + md)).find(v => v > today);
        return hit(d, true);
    }
    if (/며칠|조만간|곧|soon|few days/.test(t)) return hit(today + 3 * DAY, true);
    if (/오늘|이따|오전|오후|아침|점심|저녁|밤|새벽|today|tonight|this (?:morning|afternoon|evening)|later today/.test(t)) return hit(today);
    return null;
}
export const isSomeday = t => /언젠가|나중에|기한\s*없|평생|영원|항상|매일|someday|always/i.test(String(t ?? ''));

// '오후 3시 20분', '08:30', '저녁' → 하루 안의 분. 시각이 없으면 null.
export function parseClock(text) {
    const t = String(text ?? '');
    let m = t.match(/(\d{1,2}):(\d\d)/) || t.match(/(\d{1,2})\s*시(?!간)(?:\s*(\d{1,2})\s*분|\s*(반))?/) || t.match(/(\d{1,2})\s*()(?=\s*(?:am|pm)\b)/i);
    if (m) {
        let h = Number(m[1]);
        const min = m[3] ? 30 : Number(m[2] || 0);
        if (h > 24 || min > 59) return null;
        if (h < 12 && /오후|저녁|밤|pm/i.test(t)) h += 12;
        if (h === 12 && /오전|새벽|am/i.test(t)) h = 0;
        return h % 24 * 60 + min;
    }
    for (const [re, h] of [[/새벽|dawn/i, 4], [/아침|오전|morning/i, 8], [/점심|한낮|정오|noon|midday/i, 12], [/오후|afternoon/i, 14], [/저녁|evening/i, 18], [/밤|night/i, 22]]) if (re.test(t)) return h * 60;
    return null;
}

// 장면이 건너뛴 시각. days는 숫자나 '사흘 뒤' 같은 말. 과거로 가면 null.
// 같은 날로 말했는데 그 시각이 이미 지났으면(밤 10시에 '아침'), 다음 날 그 시각으로 본다.
export function skipTo(now, days, clock) {
    const n = Number(days), at = parseClock(clock);
    const base = days !== '' && days != null && Number.isFinite(n) ? startOf(now) + Math.round(n) * DAY : toMin(parseWhen(days, now)?.date ?? '');
    if (!Number.isFinite(base)) return null;
    let target = base + (at ?? (base > startOf(now) ? 8 * 60 : now - startOf(now)));
    if (target <= now && at != null && base === startOf(now) && !/오늘|today|tonight/i.test(String(days) + ' ' + String(clock))) target += DAY;
    return target > now && target - now <= 366 * 100 * DAY ? target : null;
}

// 사용자가 글 맨 앞에 '(다음 날 아침)', '[사흘 뒤]', '*3일 후*'처럼 적은 시간 건너뛰기. 없으면 null.
export function markedSkip(text, now) {
    const m = String(text ?? '').trim().match(/^[(\[*【<〈]+\s*([^()\[\]*【】<>〈〉\n]{1,24}?)\s*[)\]*】>〉]+/);
    if (!m || /ooc|지시|메모/i.test(m[1]) || !/뒤|후|지나|다음\s*날|이튿날|내일|모레|아침|점심|저녁|밤|새벽|later|next|tomorrow|morning|evening|night/i.test(m[1])) return null;
    const rel = relSkip(m[1]);
    return rel ? now + rel : skipTo(now, m[1], m[1]);
}
// '2시간 뒤', '30분 후', '한 시간 반 뒤', '잠시 후', '3 hours later' : 지금부터 몇 분 뒤인지. 날짜 단위면 0
const KNUM = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열두: 12 };
export function relSkip(text) {
    const t = String(text ?? '');
    if (/잠시|잠깐|조금\s*(?:뒤|후)|a\s*bit\s*later/i.test(t)) return 30;
    if (/한참|몇\s*시간|a\s*few\s*hours/i.test(t)) return 180;
    const m = t.match(/(\d+(?:\.\d+)?|열두|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(시간|분)\s*(반)?\s*(?:뒤|후|지나)/) || t.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?)\s*later/i);
    if (!m) return 0;
    const n = Number(m[1]) || KNUM[m[1]] || 0, hour = /시간|h/i.test(m[2]);
    return Math.round(n * (hour ? 60 : 1) + (m[3] && hour ? 30 : 0));
}

// ── 반복 일정 ──
const SPAN = { '3일 동안': 3, '일주일 동안': 7, '2주 동안': 14 };
export const REPEATS = ['한 번', '매일', '평일', '매주', '매월', ...Object.keys(SPAN)];
export function repeatsOn(r, date) {
    const gap = (toMin(date) - toMin(r.date)) / DAY;
    if (!(gap >= 0)) return false;
    if (SPAN[r.repeat]) return gap < SPAN[r.repeat];
    return r.repeat === '매일' || r.repeat === '평일' && ![0, 6].includes(weekday(toMin(date))) || r.repeat === '매주' && gap % 7 === 0 || r.repeat === '매월' && r.date.slice(-2) === date.slice(-2);
}
export const dday = (date, now) => {
    const n = Math.round((toMin(date) - startOf(now)) / DAY);
    return n ? 'D' + (n > 0 ? '-' : '+') + Math.abs(n) : '오늘';
};
export const daysAway = (date, now) => {
    const n = Math.round((toMin(date) - startOf(now)) / DAY);
    return n ? Math.abs(n) + '일 ' + (n > 0 ? '뒤' : '전') : '오늘';
};
export const longDate = date => Number(date.slice(5, 7)) + '월 ' + Number(date.slice(8)) + '일 ' + WEEK[weekday(toMin(date))];
