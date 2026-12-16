import {
    DAY,
    dateOf,
    toMin,
    clockOf,
    parseWhen,
    partOf,
    isSomeday,
    skipTo,
    holiday,
    repeatsOn
} from './time.js?v=030';
export {
    dateOf,
    toMin
};
export const key = 'scene_petal_v1';
export const defaults = {
    rev: 0,
    extra: [],
    menu: '보통',
    face: '보통',
    font: '기본',
    secretAuto: true,
    holidays: true,
    remind: true,
    maxSide: 1280,
    quality: 82,
    engine: '현재 AI',
    inLang: 'English',
    outLang: '한국어',
    replaceMode: '미리보기',
    warnTr: true,
    manualTr: false,
    trFirst: true,
    gloss: '',
    phone: false,
    contact: '가끔',
    smsLang: '기존',
    difficulty: '기존',
    speed: '보통',
    encounters: false,
    news: false,
    touch: false,
    freq: '매번',
    target: 0,
    literary: false,
    enabled: true,
    theme: '딸기우유',
    layout: true,
    cai: false,
    choices: 3,
    auto: true,
    art: true,
    multi: false,
    relations: true,
    moods: true,
    stats: true,
    money: true,
    plan: true,
    music: true,
    quick: true,
    thought: true,
    assistant: true,
    lang: '기존',
    style: '기존',
    pace: '기존',
    imp: '기존',
    genre: '기존',
    length: '기존',
    voice: '기존',
    amount: '기존',
    cast: '기존',
    size: 16,
    presets: [],
    step: 0,
    level: 11,
    attempt: true,
    hide: false,
    unit: '원',
    rate: 1,
    labels: [
        'H',
        'M'
    ],
    colors: [
        '#de7189',
        '#73a6d0'
    ],
    translate: false
};
export const stats = () => ({
    hp: 80,
    mood: 70,
    wear: '',
    body: '',
    ex: {},
    feel: 'neutral',
    thought: '',
    effects: [],
    like: 0,
    trust: 0,
    mine: 0,
    faith: 0,
    why: {},
    delta: {},
    stage: '',
    since: ''
});
export const today = () => {
    const d = new Date();
    return Math.floor((+d - d.getTimezoneOffset() * 60000) / 60000);
};
export const initial = () => ({
    now: today(),
    place: '',
    weather: '',
    cash: 50000,
    bag: [],
    names: [],
    persons: [],
    me: stats(),
    events: [],
    promises: [],
    song: '',
    secrets: [],
    rules: [
        true,
        false,
        true,
        false,
        false,
        false,
        false,
        false
    ],
    quiet: false,
    mode: 0,
    picks: [
        [],
        [],
        []
    ],
    notes: [
        '',
        ''
    ],
    options: [],
    trail: [],
    times: [],
    issues: [],
    routines: [],
    cycle: '',
    interval: 28,
    days: 5,
    seen: [],
    start: false
});
export const ruleNames = [
    '모브 배경 등장',
    '돌발 사건',
    '외부 연락',
    '세계 자율 진행',
    'NPC 개입',
    '강제 종료',
    '인물 떠나기',
    '장면 마무리'
];
export const fields = [
    'like',
    'trust',
    'mine',
    'faith'
];
export const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));
export const cut = (s, n = 60) => typeof s === 'string' ? s.trim().slice(0, n) : '';
export function addPerson(s, name) {
    const n = cut(name);
    if (!n || s.names.includes(n) || s.names.length >= 24)
        return;
    s.names.push(n);
    s.persons.push(stats());
}
export function rules(s) {
    if (s.quiet)
        return 'Keep only the people already present. No intrusions, extras, events, calls, departures, forced endings or scene closure.';
    const ids = s.picks[s.mode].map(i => s.names[i]).filter(Boolean);
    return [
        s.mode === 1 ? 'Only these named characters: ' + (ids.join(',') || 'none') : s.mode === 2 ? 'Exclude: ' + ids.join(',') : '',
        s.rules[0] ? 'Extras may appear as incidental background only.' : '',
        '금지: ' + ruleNames.filter((_, i) => !s.rules[i]).join(',') + '. Permission never requires an event.'
    ].filter(Boolean).join(' ');
}
export function prompt(s, c, ooc, pass, dice) {
    const directives = [
        ...s.notes,
        ...c.presets.filter(x => x.on).map(x => x.t)
    ].filter(Boolean);
    const now = dateOf(s.now);
    const cycle = cycleDay(s, now), today = [
            c.holidays && holiday(now),
            c.plan && (s.routines || []).filter(r => repeatsOn(r, now)).map(r => r.part + ' ' + r.title).join(', ')
        ].filter(Boolean).join(', ');
    const state = [
        now + ' ' + '일월화수목금토'[new Date(s.now * 60000).getUTCDay()] + ' ' + clockOf(s.now),
        today && '오늘 ' + today,
        cycle && '나 생리 ' + cycle + '일째',
        s.place,
        s.weather,
        c.money ? '잔액 ' + s.cash + c.unit + ' 가방 ' + s.bag.join(',') : '',
        c.plan ? s.events.filter(e => Math.abs(toMin(e.date) - s.now) < 4320).slice(0, 5).map(e => e.date + ' ' + e.part + ' ' + e.title).join(',') + ' ' + s.promises.join(',') : ''
    ];
    for (const [i, p] of [
            s.me,
            ...s.persons
        ].entries()) {
        if (i > 0 && s.mode === 2 && s.picks[2].includes(i - 1))
            continue;
        if (i > 0 && s.mode === 1 && !s.picks[1].includes(i - 1))
            continue;
        const vals = fields.map(k => p[k] + (p.delta[k] ? '(' + p.delta[k] + ')' : '')).join('/');
        state.push([
            i ? s.names[i - 1] : '나',
            p.wear,
            p.body ? '몸 상태 ' + p.body : '',
            c.stats ? [
                '체력 ' + p.hp,
                '기분 ' + p.mood,
                ...c.extra.map(x => x.n + ' ' + (p.ex?.[x.n] ?? 50))
            ].join(' ') : '',
            c.moods ? p.effects.filter(x => x.until > s.now).map(x => x.name).join(',') : '',
            i && c.relations ? p.stage + ' 상대→나 호감/신뢰, 나→상대 호감/신뢰 ' + vals : ''
        ].filter(Boolean).join(' '));
    }
    const base = state.filter(Boolean).join('; ');
    if (ooc)
        return [
            '[OOC only. Pause fiction. No state update.]',
            ...new Set(directives),
            pass ? base : ''
        ].filter(Boolean).join('\n');
    const style = [
        'style',
        'pace',
        'imp',
        'genre',
        'length',
        'voice',
        'amount',
        'cast',
        'lang'
    ].map((k, i) => c[k] === '기존' || c.cai && k === 'imp' ? '' : [
        '문체',
        '속도',
        '사칭',
        '장르',
        '분량',
        '묘사',
        '대사',
        '범위',
        '언어'
    ][i] + ' ' + c[k]).filter(Boolean).join(', ');
    const out = [
        '[현재 장면] ' + base,
        rules(s),
        style,
        ...new Set(directives)
    ];
    if (c.literary)
        out.push('인물의 시야에 가까운 한국어 소설로 이어 쓴다. 직전 대사의 여운이나 아직 끝나지 않은 동작에서 시작한다. 상대에게도 지금 원하는 것과 감추려는 것이 있다. 말과 행동이 조금 어긋나는 순간을 살리고, 속마음은 그 인물만 할 법한 말로 짧게 끼워 넣는다. 말투와 호칭은 관계와 직전 대화에 맞춘다. 감정을 설명한 뒤 같은 뜻을 몸짓으로 반복하지 않는다. 사용자가 쓴 문장을 복창하거나 장면의 의미를 해설하지 않는다. 한 번의 답에는 관계나 상황이 달라지는 구체적인 순간 하나면 충분하다. 별도의 사칭 지시가 없으면 사용자의 대사와 선택은 비워 둔다. 사용자가 다시 반응할 자리에 멈춘다. 매번 질문으로 끝낼 필요는 없다.');
    if (c.attempt)
        out.push('Treat user actions as attempts. Weigh feasibility, consent, relative ability, relationship and facts. Characters can refuse. Do not force success or failure.' + (dice ? ' D20 ' + dice + ' vs ' + c.level + ' as a factor.' : ''));
    if (!c.cai && c.imp !== '기존')
        out.push({
            없음: 'Never write user actions, words or thoughts.',
            살짝: 'Only elaborate attempted physical actions. No invented user dialogue.',
            전부: 'Write both sides in novel prose, including user dialogue and inner life.',
            대화: 'Supply user dialogue only within the requested intent.'
        }[c.imp]);
    if (c.cai)
        out.push('Latest input is a private note. Begin with <me>only the user’s attempted words and actions in prose</me>. Then write others reacting in close novel prose. Stop before the user reacts again. No forced question.');
    if (c.translate)
        out.push('Include ' + c.outLang + ' translation in ko below, using the same <me> boundary.');
    out.push(...secretLines(s));
    const schema = [];
    if (c.auto) {
        schema.push('minutes:elapsed in this reply (not plans/flashbacks)' + (c.step ? '' : ', or jump:[days later,"HH:MM"] when the scene itself skips ahead') + ',place,weather');
        if (c.plan)
            schema.push('event:[day as the story says it (내일, 사흘 뒤, 다음 주 금요일, 12월 25일),오전/오후/미정,title] for any plan even if vague,promise:pledge with no day');
        if (c.money)
            schema.push('cash:signed change,item:[name,quantity change]');
        if (c.music)
            schema.push('song:title only if fitting');
        schema.push('people:[{name (나 for user),wear,body:physical condition if changed' + (c.art ? ',feel:English expression label' : '') + (c.thought ? ',thought:occasional short private thought, never for 나' : '') + (c.stats ? ',hp,mood (signed changes)' + (c.extra.length ? ',ex:{' + c.extra.map(x => '"' + x.n + '"').join(',') + ': signed changes}' : '') : '') + (c.relations ? ',like,trust (toward user),mine,faith (reverse), all small signed changes,why:reason,stage' : '') + (c.moods ? ',effect:[emotion,cause,minutes]' : '') + '}]');
    }
    if (c.auto && c.secretAuto)
        schema.push('secret:[keeper name (나 for user; "나+name" for something only those two share),the secret in one Korean sentence,[2-4 distinctive words that would give it away]] only when this reply newly establishes something a character deliberately hides or only two people share; rare, never one already listed');
    if (c.auto && s.secrets.some(x => x.kind === '비밀' && !x.open))
        schema.push('revealed:[ids of Secrets that came out openly in this reply]');
    if (c.quick && c.choices)
        schema.push('choices:' + c.choices + ' Korean next actions as [[안전/모험/대가,text]]');
    if (c.translate)
        schema.push('ko:' + c.outLang + ' story');
    if (schema.length)
        out.push('Finish with one hidden <!--PETAL {...}--> valid JSON. Only changed keys. No recap. ' + schema.join('; '));
    return out.filter(Boolean).join('\n');
}
// 비밀 : 내용은 본편에 보내되 누가 아는지, 어디까지 티 내는지, 추궁받으면 어떻게 하는지를 함께 적는다
const who = n => n === '나' ? 'the user character' : n;
export function tidyState(s) {
    for (const p of [
            s.me,
            ...s.persons
        ]) {
        p.ex ??= {};
        p.body ??= '';
    }
    s.times ??= [];
    s.issues ??= [];
    s.routines ??= [];
    return tidySecrets(s);
}
export const cycleDay = (s, date) => {
    if (!s.cycle || !(s.days > 0))
        return 0;
    const n = (toMin(date) - toMin(s.cycle)) / DAY;
    return n >= 0 && n % s.interval < s.days ? n % s.interval + 1 : 0;
};
export function issue(s, text, at = null) {
    s.issues = [
        ...s.issues || [],
        {
            text,
            at
        }
    ].slice(-20);
}
// 시간을 옮기고 기록한다. 되돌릴 때는 그 뒤에 '며칠 뒤'로 적힌 일정도 같은 만큼 옮긴다.
export function moveTime(s, to, at = null) {
    if (Math.abs(to - s.now) >= 180 || dateOf(to) !== dateOf(s.now))
        s.times = [
            ...s.times || [],
            {
                from: s.now,
                to,
                at
            }
        ].slice(-12);
    s.now = to;
}
export function shiftTime(s, delta, sinceAt = null) {
    const days = (toMin(dateOf(s.now + delta)) - toMin(dateOf(s.now))) / DAY;
    let moved = 0;
    s.now += delta;
    for (const p of [
            s.me,
            ...s.persons
        ])
        for (const e of p.effects)
            e.until += delta;
    if (days && sinceAt != null)
        for (const e of s.events)
            if (e.rel && e.at != null && e.at >= sinceAt) {
                e.date = dateOf(toMin(e.date) + days * DAY);
                moved++;
            }
    return moved;
}
export function undoTime(s, i) {
    const x = s.times[i];
    if (!x)
        return 0;
    s.times.splice(i, 1);
    const delta = x.from - x.to;
    for (const later of s.times.slice(i)) {
        later.from += delta;
        later.to += delta;
    }
    return shiftTime(s, delta, x.at);
}
export function tidySecrets(s) {
    let top = Math.max(0, ...s.secrets.map(x => Number(x.id) || 0));
    for (const x of s.secrets) {
        x.id = Number(x.id) || ++top;
        x.signs = Array.isArray(x.signs) ? x.signs : [];
        x.knows = Array.isArray(x.knows) ? x.knows : [];
        x.leaks = Array.isArray(x.leaks) ? x.leaks : [];
        x.shows = x.shows || '';
        x.cover = x.cover || '';
        x.open = !!x.open;
    }
    return s;
}
export const nextSecretId = s => Math.max(0, ...s.secrets.map(x => Number(x.id) || 0)) + 1;
export function secretLines(s) {
    const out = [];
    let guarded = false;
    for (const x of s.secrets) {
        const direct = !x.when || x.when === '직접 공개', until = direct ? 'the user brings it out' : x.when;
        if (x.open) {
            out.push('Already out in the open: ' + x.owner + ' ' + x.kind + ': ' + x.text);
            continue;
        }
        if (x.kind === '둘만') {
            out.push('Shared only between the user character and ' + x.owner + ': ' + x.text + '. Those two may allude to it when alone or by a glance; nobody else knows it happened.');
            continue;
        }
        if (x.kind !== '비밀') {
            out.push('Private ' + x.owner + ' ' + x.kind + ': ' + x.text + '. It may quietly drive choices, but nobody states it or knows it uninformed until ' + until + '.');
            continue;
        }
        guarded = true;
        const know = [...new Set([
                x.owner === '전역' ? '' : x.owner,
                ...x.knows || []
            ])].filter(Boolean);
        out.push([
            'Secret ' + x.id + ' (' + (x.owner === '전역' ? 'of the world' : 'kept by ' + who(x.owner)) + '): ' + x.text,
            know.length ? 'Only ' + know.map(who).join(', ') + ' know' + (know.length > 1 ? '' : 's') + '; everyone else is unaware' : 'No character knows it',
            x.shows ? 'May show on the surface, small and unexplained: ' + x.shows : '',
            x.cover ? 'How it looks to others: ' + x.cover : '',
            'Stays closed until: ' + until,
            x.back ? 'The last reply came too close to this; step back, no hints about it now' : ''
        ].filter(Boolean).join('. ') + '.');
    }
    if (guarded)
        out.push('Secrets rule: use them to shape behaviour, not as topics. Unaware characters never suspect, guess or react as if they knew. Narration does not state, foreshadow or point at them. If pressed, the keeper deflects in their own manner (half-answer, joke, change of subject) and confirms nothing. Most replies do not touch them at all.');
    return out;
}
const flat = t => String(t ?? '').toLowerCase().replace(/[\s"'“”‘’「」『』.,!?…~()[\]*_-]/g, '');
export function hasSign(text, sign) {
    const w = String(sign ?? '').trim().toLowerCase();
    if (flat(w).length < 2)
        return false;
    if (/^[a-z0-9 '-]+$/.test(w))
        return new RegExp('(^|[^a-z0-9])' + w.replace(/[-.*+?^${}()|[\]\\]/g, '\\$&')).test(String(text ?? '').toLowerCase());
    return flat(text).includes(flat(w));
}
export const splitSigns = v => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[,，、\n]/)).map(x => cut(x, 20)).filter(x => flat(x).length > 1))].slice(0, 8);
// 답에 들키는 낱말이나 비밀 문장 조각이 나왔는지 본다. 사용자가 방금 먼저 쓴 낱말은 세지 않는다
export function findLeaks(s, text, said = '') {
    const body = flat(text), mine = flat(said), hits = [];
    for (const x of s.secrets) {
        if (x.kind !== '비밀' || x.open)
            continue;
        let word = (x.signs || []).find(w => hasSign(text, w) && !hasSign(said, w));
        if (!word) {
            const v = flat(x.text);
            for (let i = 0; i + 12 <= v.length; i += 2) {
                const p = v.slice(i, i + 12);
                if (body.includes(p) && !mine.includes(p)) {
                    word = '비밀 내용 그대로';
                    break;
                }
            }
        }
        if (word)
            hits.push({
                id: x.id,
                word
            });
    }
    return hits;
}

const pairs = t => {
    const v = flat(t), o = new Set();
    for (let i = 0; i < v.length - 1; i++)
        o.add(v.slice(i, i + 2));
    return o;
};
export function sameSecret(a, b) {
    const x = flat(a), y = flat(b);
    if (!x || !y)
        return false;
    if (x.includes(y) || y.includes(x))
        return true;
    const p = pairs(a), q = pairs(b);
    let n = 0;
    for (const k of p)
        if (q.has(k))
            n++;
    return n / Math.min(p.size, q.size) > 0.6;
}
export function addFoundSecret(s, v) {
    if (!Array.isArray(v) || s.secrets.length >= 30)
        return null;
    const owner = cut(v[0]), text = cut(v[1], 600);
    if (!owner || flat(text).length < 4 || s.secrets.some(x => sameSecret(x.text, text)))
        return null;
    const names = [
        '나',
        ...s.names
    ].map(flat);
    const pair = owner.match(/^(?:나|user)\s*[+&,]\s*(.+)$/i) || owner.match(/^(.+?)\s*[+&,]\s*(?:나|user)$/i);
    if (pair) {
        const x = {
            id: nextSecretId(s),
            text,
            owner: pair[1],
            kind: '둘만',
            when: '직접 공개',
            signs: [],
            knows: [],
            shows: '',
            cover: '',
            leaks: [],
            open: false,
            auto: true
        };
        s.secrets.push(x);
        return x;
    }
    const x = {
        id: nextSecretId(s),
        text,
        owner: /^(전역|세계|world)$/i.test(owner) ? '전역' : owner,
        kind: '비밀',
        when: '직접 공개',
        signs: splitSigns(v[2]).filter(w => !names.includes(flat(w))),
        knows: [],
        shows: '',
        cover: '',
        leaks: [],
        open: false,
        auto: true
    };
    s.secrets.push(x);
    return x;
}
export function parse(raw) {
    const text = String(raw || ''), m = text.match(/<!--\s*PETAL\s*([\s\S]*?)-->/i);
    let data = {}, bad = false;
    if (m)
        try {
            const obj = JSON.parse(m[1]);
            if (obj && typeof obj === 'object' && !Array.isArray(obj))
                data = obj;
        } catch {
            bad = true;
        }
    const body = text.replace(/<!--\s*PETAL[\s\S]*?(?:-->|$)/ig, '').trim(), parts = body.match(/^\s*<me>([\s\S]*?)<\/me>\s*([\s\S]+)$/i);
    return {
        body,
        data,
        parts,
        bad,
        found: !!m
    };
}
const loose = x => String(x).replace(/[^\p{L}\p{N}]/gu, '');
// 같은 일정이 다시 나오면 새로 넣지 않고 날짜만 고친다
export function addEvent(s, when, part, title, at = null) {
    if (!when || isSomeday(when)) {
        if (!s.promises.some(x => loose(x) === loose(title)))
            s.promises.push(title);
        return null;
    }
    const hit = parseWhen(when, s.now), same = s.events.find(e => loose(e.title) === loose(title) && e.date >= dateOf(s.now));
    if (!hit && !same)
        issue(s, '「' + title + '」 날짜를 몰라서 사흘 뒤로 적어 뒀어요 · ' + when, at);
    const x = {
        title,
        date: hit?.date || dateOf(s.now + 3 * DAY),
        part: [
            '오전',
            '오후'
        ].includes(part) ? part : partOf(when) || '미정',
        approx: !hit || hit.approx,
        rel: !hit || hit.rel,
        at
    };
    if (same) {
        if (hit && (!hit.approx || same.approx))
            Object.assign(same, x);
        return null;
    }
    s.events.push(x);
    return x;
}
export function apply(s, c, d, at = null) {
    const arr = v => Array.isArray(v) ? v : [];
    s.options = arr(d.choices).filter(x => Array.isArray(x) && cut(x[1])).slice(0, c.choices).map(([k, v]) => [
        [
            '안전',
            '모험',
            '대가'
        ].includes(k) ? k : '안전',
        cut(v, 150)
    ]);
    if (!c.auto)
        return;
    let next = s.now + Math.floor(c.step || clamp(d.minutes, 0, 525600));
    if (!c.step && Array.isArray(d.jump)) {
        const to = skipTo(s.now, d.jump[0], d.jump[1]);
        if (to)
            next = to;
        else
            issue(s, '시간 건너뛰기를 읽지 못해서 그대로 뒀어요 · ' + cut(String(d.jump), 40), at);
    }
    moveTime(s, Math.min(toMin('9999-12-31'), next), at);
    for (let k of [
            'place',
            'weather',
            'song'
        ])
        if (cut(d[k]) && (k !== 'song' || c.music))
            s[k] = cut(d[k]);
    if (c.money) {
        s.cash += Math.round(clamp(d.cash, -100000000, 100000000));
        let [n, q] = arr(d.item);
        n = cut(n);
        if (n && q) {
            const i = s.bag.findIndex(x => x.split(' × ')[0] === n), v = clamp((i < 0 ? 0 : Number(s.bag[i].split(' × ')[1]) || 1) + Number(q), 0, 9999);
            if (i >= 0)
                s.bag.splice(i, 1);
            if (v)
                s.bag.push(n + ' × ' + v);
        }
    }
    if (c.plan) {
        const list = Array.isArray(d.event?.[0]) ? d.event.slice(0, 4) : [d.event];
        for (const v of list) {
            const [when, part, title] = arr(v).map(x => cut(x));
            if (title)
                addEvent(s, when, part, title, at);
        }
        if (cut(d.promise) && !s.promises.includes(cut(d.promise)))
            s.promises.push(cut(d.promise));
    }
    for (const p of [
            s.me,
            ...s.persons
        ]) {
        p.delta = {};
        p.thought = '';
        p.effects = p.effects.filter(x => x.until > s.now);
    }
    for (const x of arr(d.people).slice(0, 12)) {
        if (!x || !cut(x.name))
            continue;
        const n = cut(x.name);
        if (n !== '나')
            addPerson(s, n);
        const p = n === '나' ? s.me : s.persons[s.names.indexOf(n)];
        if (!p)
            continue;
        for (const k of [
                'wear',
                'body',
                'feel',
                'thought',
                'stage'
            ])
            if (cut(x[k]) && !(k === 'thought' && n === '나') && (k !== 'stage' || c.relations) && (k !== 'thought' || c.thought))
                p[k] = cut(x[k]);
        for (const k of [
                ...c.stats ? [
                    'hp',
                    'mood'
                ] : [],
                ...c.relations ? fields : []
            ])
            if (Number.isFinite(x[k]) && x[k]) {
                const old = p[k];
                p[k] = clamp(old + Math.round(clamp(x[k], -20, 20) * (c.speed === '느리게' ? 0.5 : c.speed === '빠르게' ? 1.5 : 1)), fields.includes(k) ? -100 : 0, 100);
                p.delta[k] = p[k] - old;
                p.why[k] = cut(x.why) || '이유 미제공';
            }
        if (c.stats && x.ex && typeof x.ex === 'object')
            for (const g of c.extra)
                if (Number.isFinite(x.ex[g.n])) {
                    p.ex ??= {};
                    p.ex[g.n] = clamp((p.ex[g.n] ?? 50) + Math.round(clamp(x.ex[g.n], -20, 20)), 0, 100);
                }
        const [name, reason, length] = arr(x.effect);
        if (c.moods && cut(name)) {
            p.effects.push({
                name: cut(name, 12),
                reason: cut(reason),
                until: s.now + clamp(length || 90, 1, 10080)
            });
            p.effects = p.effects.slice(-12);
        }
    }
}
