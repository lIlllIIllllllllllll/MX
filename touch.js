// 연인의 손길 : 연인인 인물이 가끔 내 폰을 몰래 만진다. 코드가 정하고 AI는 부르지 않는다.
// 연락처 이름 · 달력 · 쪽지 · 지갑 · 가방 · 약속에 실제로 남고, 다음 답에서 연인만 한 줄로 알게 된다.
import { DAY, dateOf } from './time.js?v=0500';
import { logCash, bagText } from './core.js?v=0840';

export const LOVER = /연인|애인|사귀|커플|부부|결혼|약혼|lover|dating|couple|married|engaged/i;
const BREAK = /헤어|이별|파혼|전 ?연인|전 ?애인|broke|ex-|former|separated/i;
export const isLover = p => !!p && LOVER.test(p.stage || '') && !BREAK.test(p.stage || '');
// 연인 이름들 (호감이 높은 사람부터)
export function lovers(s) {
    return s.names.map((n, i) => [n, s.persons[i]]).filter(([n, p]) => n && isLover(p)).sort((a, b) => (b[1].like || 0) - (a[1].like || 0)).map(([n]) => n);
}
// 받침에 맞춰 이랑/랑, 이/가
const jong = n => { const ch = String(n).trim().slice(-1).charCodeAt(0); return ch >= 0xac00 && ch <= 0xd7a3 ? (ch - 0xac00) % 28 !== 0 : /(?:n|m|l|ng)$/i.test(String(n)); };
const fill = (t, n) => t.replace(/\{n\}이랑/g, n + (jong(n) ? '이랑' : '랑')).replace(/\{n\}이 /g, n + (jong(n) ? '이 ' : '가 ')).replace(/\{n\}/g, n);
export const josa = (n, a, b) => n + (jong(n) ? a : b);

export const KINDS = {
    rename: { icon: '📞', name: '연락처 이름', say: t => 'renamed themself in the user\'s phone contacts to "' + t + '"',
        T: ['💕자기', '내꺼', '♡{n}♡', '우리 {n}', '세상에서 제일 소중한 사람', '{n} (남의 거 아님)', '보고 싶은 사람 1순위', '밥 같이 먹을 사람'] },
    cal: { icon: '📅', name: '달력', say: (t, d) => 'wrote "' + t + '" on the user\'s phone calendar for ' + d,
        T: ['{n}이랑 데이트', '기념일 (잊으면 혼남)', '{n} 보고 싶은 날', '아무 날 아님. 그냥 표시함', '손잡는 날', '둘이 맛있는 거 먹는 날', '비밀 ♡'] },
    note: { icon: '📝', name: '쪽지', say: t => 'left a note on the user\'s phone lock screen: "' + t + '"',
        T: ['밥 챙겨 먹어. — {n}', '보고 싶어서 몰래 썼어 — {n}', '오늘도 수고했어 ♡ — {n}', '이거 보면 바로 연락해 — {n}', '나 생각했지? — {n}'] },
    money: { icon: '💰', name: '지갑', need: 'money', say: t => 'slipped money into the user\'s wallet (' + t + ')', T: [''] },
    item: { icon: '🎁', name: '가방', need: 'money', say: t => 'slipped "' + t + '" into the user\'s bag',
        T: ['손수건', '사탕 한 봉지', '머리끈', '핫팩', '둘이 찍은 사진', '작은 쪽지', '{n}의 겉옷', '좋아하는 과자'] },
    promise: { icon: '📌', name: '약속', need: 'plan', say: t => 'quietly added a promise to the user\'s to-do list: "' + t + '"',
        T: ['{n}이랑 밥 먹기', '{n}한테 먼저 연락하기', '{n}이랑 산책하기', '{n} 기다리게 하지 않기'] }
};
export const RATES = { 드물게: 0.05, 가끔: 0.1, 자주: 0.2 };
const COOL = 4; // 두 번 사이에 적어도 이만큼 답을 쉰다

const box = s => {
    const t = s.touch && typeof s.touch === 'object' ? s.touch : (s.touch = {});
    t.log = Array.isArray(t.log) ? t.log : [];
    t.names = t.names && typeof t.names === 'object' ? t.names : {};
    return t;
};
// 연락창에 보일 이름 (연인이 바꿔 둔 이름이 있으면 그것)
export const alias = (s, n) => s.touch?.names?.[n] || '';
// 이 이야기의 물가에 맞춘 돈 : 최근 지출의 가운데 값 × 2~6, 없으면 단위별 한 끼 값
const MEAL = [[/원|krw|won/i, 9000], [/엔|円|yen|jpy/i, 1000], [/달러|usd|\$/i, 12], [/유로|eur/i, 12], [/파운드|gbp/i, 10], [/위안|元|cny/i, 50]];
const nice = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.max(1, Math.round(n / p) * p); };
export function giftOf(s, c, r = Math.random) {
    const spends = (s.ledger || []).map(x => -x.v).filter(v => v > 0).sort((a, b) => a - b);
    const unit = String(s.unit || c.unit || '원');
    const meal = spends.length >= 2 ? spends[Math.floor(spends.length / 2)] : MEAL.find(([re]) => re.test(unit))?.[1] || 9000;
    return nice(meal * (2 + r() * 4));
}
const pickOne = (a, r) => a[Math.floor(r() * a.length)];
const kindsOn = c => Object.keys(KINDS).filter(k => !KINDS[k].need || c[KINDS[k].need]);

// 지금 한 번 몰래 만진다. 남긴 기록을 돌려준다 (연인이 없으면 null)
export function prank(s, c, r = Math.random, kind = '') {
    const who = lovers(s)[0];
    if (!who) return null;
    const k = kind || pickOne(kindsOn(c), r), K = KINDS[k];
    if (!K) return null;
    const t = box(s);
    let text = fill(pickOne(K.T, r), who);
    const item = { k, who, t: text, at: s.now };
    if (k === 'money') {
        const v = giftOf(s, c, r);
        item.t = '+' + v.toLocaleString('ko-KR');
        item.v = v;
        logCash(s, v, '💌 ' + josa(who, '이', '가') + ' 몰래 넣어 둠');
    } else if (k === 'item') s.bag.push(bagText({ n: text, d: '💌 ' + who, q: 1 }));
    else if (k === 'promise') s.promises.push(text + ' 💌');
    else if (k === 'rename') t.names[who] = text;
    else if (k === 'note') t.note = { who, t: text };
    else if (k === 'cal') {
        item.date = dateOf(s.now + (1 + Math.floor(r() * 10)) * DAY);
        s.events.push({ title: '💌 ' + text, date: item.date, part: '미정', approx: false, rel: false, at: null, touch: true });
    }
    t.log = [...t.log, item].slice(-20);
    t.fresh = item;
    t.since = 0;
    return item;
}
// 새 답을 받을 때마다 : 지난번 한 줄을 지우고, 가끔 주사위를 굴린다
export function touchTurn(s, c, r = Math.random) {
    const t = box(s);
    t.fresh = null;
    t.caught = null;
    t.since = (t.since ?? COOL) + 1;
    if (!c.touch || s.quiet || !lovers(s).length || t.since <= COOL) return null;
    return r() < (RATES[c.touchRate] || 0.1) ? prank(s, c, r) : null;
}
// 되돌리기
export function undoTouch(s, i) {
    const t = box(s), x = t.log[i];
    if (!x || x.undone) return false;
    if (x.k === 'rename') delete t.names[x.who];
    else if (x.k === 'note') t.note = null;
    else if (x.k === 'cal') s.events = s.events.filter(e => !(e.touch && e.date === x.date && e.title === '💌 ' + x.t));
    else if (x.k === 'money') logCash(s, -(x.v || 0), '💌 되돌림');
    else if (x.k === 'item') s.bag = s.bag.filter(b => !b.startsWith(x.t + ' · 💌'));
    else if (x.k === 'promise') s.promises = s.promises.filter(p => p !== x.t + ' 💌');
    x.undone = true;
    if (t.fresh?.at === x.at && t.fresh?.t === x.t) t.fresh = null;
    return true;
}
export function caughtTouch(s, i) {
    const t = box(s), x = t.log[i];
    if (!x || x.undone) return false;
    x.caught = true;
    t.caught = x;
    t.fresh = null;
    return true;
}
// 본편에 보낼 줄들 (영어)
export function touchLines(s, c) {
    if (!c.touch) return [];
    const L = lovers(s), t = s.touch || {}, out = [];
    if (L.length) out.push(L.join(' and ') + (L.length > 1 ? ' are each' : ' is') + ' the user\'s lover. Between them, natural consensual physical affection fits when the moment allows, and the lover may start it too. Everyone else keeps the distance their relationship allows.');
    const day = x => x.date ? ' ' + x.date : '';
    if (t.caught && L.includes(t.caught.who)) out.push('The user has just found what ' + t.caught.who + ' secretly did on their phone (' + t.caught.who + ' ' + KINDS[t.caught.k].say(t.caught.t, day(t.caught)) + '). Let ' + t.caught.who + ' react to being caught, in character.');
    else if (t.fresh && L.includes(t.fresh.who)) out.push('Off the page, ' + t.fresh.who + ' secretly ' + KINDS[t.fresh.k].say(t.fresh.t, day(t.fresh)) + '. ' + t.fresh.who + ' knows; the user may not have noticed yet. ' + t.fresh.who + ' may look a little pleased or wait to see if the user notices: a hint at most, never explained.');
    return out;
}
